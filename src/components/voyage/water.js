import * as THREE from 'three'
import { ISLE, isleHeight } from './world'

const lin = (hex) => new THREE.Color(hex)
const W = 176, D = 132 // island depth map covers this rectangle (metres)

// depth around the island, read by the sea shader for the turquoise shallows and the foam line
function depthMap() {
  const n = 128, data = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const h = isleHeight((i / (n - 1) - 0.5) * W, (j / (n - 1) - 0.5) * D - 15)
    const v = Math.round(Math.min(1, Math.max(0, (h + 9) / 12)) * 255)
    data.set([v, v, v, 255], (j * n + i) * 4)
  }
  const t = new THREE.DataTexture(data, n, n)
  t.magFilter = t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

const WAVES = /* glsl */ `
  uniform float uTime;
  // four long swells: height in x, slope in yz
  vec3 swell(vec2 p, float k) {
    vec3 r = vec3(0.); float t = uTime;
    vec2 d1 = vec2(.8, .6), d2 = vec2(-.5, .866), d3 = vec2(.96, -.28), d4 = vec2(-.7, -.71);
    float a;
    a = dot(p, d1) * .28 + t * .9;  r += vec3(sin(a) * .20, cos(a) * .20 * .28 * d1);
    a = dot(p, d2) * .47 + t * 1.2; r += vec3(sin(a) * .11, cos(a) * .11 * .47 * d2);
    a = dot(p, d3) * .81 + t * 1.6; r += vec3(sin(a) * .06, cos(a) * .06 * .81 * d3);
    a = dot(p, d4) * 1.3 + t * 2.1; r += vec3(sin(a) * .035, cos(a) * .035 * 1.3 * d4);
    return r * k;
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }`

export const AIR = { horizon: '#d3e8ee', mid: '#79b7dd', top: '#2c7bc0' }
export const DEEP = { near: '#2aa3a8', far: '#0d5a72', haze: '#167d8d' }

// polar grid: dense near the camera, reaching the horizon with few triangles
export function seaGeometry(rings = 84, spokes = 96) {
  const pos = [0, 0, 0], idx = []
  for (let r = 0; r < rings; r++) {
    const d = 0.8 * Math.pow(1.088, r) + r * 0.35
    for (let s = 0; s < spokes; s++) { const a = (s / spokes) * Math.PI * 2; pos.push(Math.cos(a) * d, 0, Math.sin(a) * d) }
  }
  for (let s = 0; s < spokes; s++) idx.push(0, 1 + ((s + 1) % spokes), 1 + s)
  for (let r = 0; r < rings - 1; r++) for (let s = 0; s < spokes; s++) {
    const a = 1 + r * spokes + s, b = 1 + r * spokes + ((s + 1) % spokes), c = a + spokes, d = b + spokes
    idx.push(a, b, c, b, d, c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2000)
  return g
}

export function seaMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 }, uUnder: { value: 0 }, uDepth: { value: depthMap() },
      uIsle: { value: new THREE.Vector4(ISLE.x, ISLE.z, Math.cos(ISLE.turn), Math.sin(ISLE.turn)) },
      uSun: { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() },
      uDeep: { value: lin('#0d4d8f') }, uMid: { value: lin('#1577ad') }, uShallow: { value: lin('#35c4bd') },
      uHor: { value: lin(AIR.horizon) }, uSky: { value: lin(AIR.mid) }, uUw: { value: lin('#5fd0cf') }, uHaze: { value: lin(DEEP.haze) },
    },
    vertexShader: /* glsl */ `
      ${WAVES}
      varying vec3 vW; varying vec3 vN;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.);
        float far = smoothstep(260., 60., distance(w.xz, cameraPosition.xz));
        vec3 s = swell(w.xz, far);
        w.y += s.x; vW = w.xyz; vN = normalize(vec3(-s.y, 1., -s.z));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      ${WAVES}
      uniform sampler2D uDepth; uniform vec4 uIsle; uniform vec3 uSun, uDeep, uMid, uShallow, uHor, uSky, uUw, uHaze; uniform float uUnder;
      varying vec3 vW; varying vec3 vN;
      void main() {
        vec3 V = normalize(cameraPosition - vW); float dist = distance(cameraPosition, vW);
        vec2 p = vW.xz; float t = uTime;
        // small ripples only shade the surface, they do not move it
        vec2 q = p * 1.1 + vec2(t * .5, -t * .35);
        float n1 = noise(q * 1.7) - .5, n2 = noise(q * 3.9 + 7.) - .5, n3 = noise(q * .5 - t * .2) - .5;
        float near = smoothstep(120., 6., dist), n4 = near > .55 ? noise(q * 8.6 - t * .4) - .5 : 0.;
        vec3 N = normalize(vN + vec3(n1 * .42 + n2 * .34 + n4 * .3, 0., n2 * .46 + n3 * .34 - n4 * .3) * (.07 + .62 * near));
        if (uUnder > .5) { // looking up from below: a bright moving window
          float up = pow(clamp(-V.y, 0., 1.), 1.5);
          vec3 c = mix(uUw * .55, vec3(.8, 1., .96), up * (.55 + n1 * .9 + n2 * .6));
          gl_FragColor = vec4(mix(c, uHaze, smoothstep(5., 58., dist)), 1.);
        } else {
          vec2 d = p - uIsle.xy; vec2 l = vec2(d.x * uIsle.z - d.y * uIsle.w, d.x * uIsle.w + d.y * uIsle.z);
          vec2 uv = vec2(l.x / ${W.toFixed(1)} + .5, (l.y + 15.) / ${D.toFixed(1)} + .5);
          float h = -9.; // metres, below sea level
          if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) h = texture2D(uDepth, uv).r * 12. - 9.;
          float shal = smoothstep(-8., -.2, h);
          float F = .04 + .96 * pow(1. - clamp(dot(N, V), 0., 1.), 5.);
          vec3 base = mix(uDeep, uMid, clamp(.35 + N.x * .9 + n3 * .5, 0., 1.));
          base = mix(base, uShallow, shal * .92);
          vec3 sky = mix(uHor, uSky, clamp(reflect(-V, N).y * 1.5, 0., 1.));
          vec3 c = mix(base, sky, clamp(F, 0., .72));
          float spec = pow(clamp(dot(reflect(-uSun, N), V), 0., 1.), 160.);
          c += vec3(1., .96, .86) * spec * mix(1.5, .55, clamp(V.y * 1.4, 0., 1.));
          // foam: a breathing line on the beach, and a rim where the hull meets the water
          float wob = noise(p * .9 + t * .25) * .9 + n1 * .5;
          float shore = smoothstep(-1.15, -.55, h + wob * .5 + sin(t * .8 + l.x * .12) * .22) ;
          float lace = smoothstep(.5, .62, noise(p * 1.4 - t * .15)) * smoothstep(-3.2, -.9, h) * .5;
          vec2 e = vec2(p.x / 3.05, (p.y - .3) / 11.3); float hull = length(e);
          float rim = smoothstep(1.34 + n1 * .22, 1.02, hull) * smoothstep(.8, 1., hull) * (.55 + n2 * .8);
          c = mix(c, vec3(.97, 1., .99), clamp(max(max(shore, lace), rim), 0., .95));
          c = mix(c, uHor, smoothstep(140., 620., dist) * .94);
          gl_FragColor = vec4(c, 1.);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      uUnder: { value: 0 }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() },
      uHor: { value: lin(AIR.horizon) }, uMid: { value: lin(AIR.mid) }, uTop: { value: lin(AIR.top) },
      uNear: { value: lin(DEEP.near) }, uFar: { value: lin(DEEP.far) }, uHaze: { value: lin(DEEP.haze) },
    },
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */ `
      ${WAVES}
      uniform vec3 uHor, uMid, uTop, uNear, uFar, uHaze, uSun; uniform float uUnder; varying vec3 vD;
      void main() {
        vec3 d = normalize(vD); vec3 c;
        if (uUnder > .5) c = d.y > 0. ? mix(uHaze, uNear, smoothstep(0., .5, d.y)) : mix(uHaze, uFar, smoothstep(0., -.5, d.y));
        else {
          c = mix(uHor, uMid, smoothstep(0., .22, d.y)); c = mix(c, uTop, smoothstep(.15, .85, d.y));
          vec2 q = d.xz / max(d.y + .12, .05); q.x += uTime * .01;
          float f = noise(q * .9) * .55 + noise(q * 2.1 + 3.) * .3 + noise(q * 4.6) * .15;
          c = mix(c, vec3(1.), smoothstep(.52, .8, f) * smoothstep(.02, .2, d.y) * .85);
          c += vec3(1., .93, .78) * pow(clamp(dot(d, uSun), 0., 1.), 24.) * .28;
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

// sea floor: sand with moving light nets, fading into the blue
export function bedMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSand: { value: lin('#e6d3a2') }, uHaze: { value: lin(DEEP.haze) } },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      ${WAVES}
      uniform vec3 uSand, uHaze; varying vec3 vW;
      float net(vec2 p, float t) {
        vec2 i = p; float c = 1.;
        for (int n = 0; n < 3; n++) { float k = t * (1. - 3.5 / float(n + 1)); i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + k) / .005), p.y / (cos(i.y + k) / .005))); }
        c = 1.17 - pow(c / 3., 1.4); return pow(abs(c), 8.);
      }
      void main() {
        float dist = distance(cameraPosition, vW);
        vec3 c = uSand * (.5 + noise(vW.xz * 2.4) * .16 + noise(vW.xz * .35) * .14);
        c += vec3(.75, 1., .92) * clamp(net(mod(vW.xz * .55, 6.2831) - 250., uTime * .55 + 23.), 0., 1.) * .42;
        c *= vec3(.62, .98, 1.);
        c = mix(c, uHaze, smoothstep(6., 48., dist));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}
