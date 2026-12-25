import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader } from '@react-three/fiber'
import { cloneShip, useNature, useShip, useVillage } from './models'
import { bedMaterial, seaGeometry, seaMaterial, skyMaterial } from './water'
import { BED, DOME, ISLE, T, bedHeight, isleHeight, isleToWorld, rng, sampleShot, smooth } from './world'
import chart from '../../assets/screens/chart.webp'
import engine from '../../assets/screens/engine.webp'
import sonar from '../../assets/screens/sonar.webp'
import terminal from '../../assets/screens/terminal.webp'

const flat = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...o })

// ---------------------------------------------------------------- ship
const SCREENS = { screen_Dash_Chart: chart, screen_Dash_Gauges: engine, screen_Dash_KeelCam: sonar, screen_Terminal_Screen_Tex: terminal }
const LIFTS = ['roof', 'mast', 'radar']

export function Ship({ progress, pose, input }) {
  const gltf = useShip()
  const tex = useLoader(THREE.TextureLoader, Object.values(SCREENS))
  const { root, node } = useMemo(() => {
    const r = cloneShip(gltf), n = {}
    r.children.forEach((o) => { n[o.name] = o; o.userData.y = o.position.y })
    Object.keys(SCREENS).forEach((k, i) => { const map = tex[i]; map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; if (n[k]) n[k].material = new THREE.MeshBasicMaterial({ map }) })
    return { root: r, node: n }
  }, [gltf, tex])
  const g = useRef(null)

  useFrame(({ clock }) => {
    const p = progress.current, t = clock.elapsedTime
    pose.apply(g.current, p, t)
    // the wheelhouse roof lifts off so the camera can drop in, and closes again above it
    const up = smooth(...T.roof, p) * (1 - smooth(...T.shut, p))
    LIFTS.forEach((k, i) => { node[k].position.y = node[k].userData.y + up * (9 + i * 1.6) })
    node.radar.rotation.y = t * 0.9
    node.helm_wheel.rotation.z = Math.sin(p * 70) * 0.9 + input.current.x * 0.7
  })
  return <group ref={g}><primitive object={root} /></group>
}

// ---------------------------------------------------------------- island
function useScatter(geo, mat, items) {
  return useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, items.length), o = new THREE.Object3D(), c = new THREE.Color()
    items.forEach((it, i) => {
      o.position.set(it.x, it.y, it.z); o.rotation.set(it.rx ?? 0, it.ry, 0); o.scale.setScalar(it.s); o.updateMatrix()
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(it.tint ?? '#ffffff'))
    })
    m.castShadow = m.receiveShadow = true
    m.computeBoundingSphere()
    return m
  }, [geo, mat, items])
}

function Terrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(150, 96, 88, 60).rotateX(-Math.PI / 2).translate(0, 0, -15)
    const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), r = rng(9)
    const wet = new THREE.Color('#c9ad7c'), sand = new THREE.Color('#ecd9a8'), grass = new THREE.Color('#7fae4d'), deep = new THREE.Color('#4f8f45')
    for (let i = 0; i < p.count; i++) {
      const h = isleHeight(p.getX(i), p.getZ(i)); p.setY(i, h)
      c.copy(wet).lerp(sand, smooth(0.1, 0.7, h)).lerp(grass, smooth(1.7, 2.6, h)).lerp(deep, smooth(4, 9, h)).multiplyScalar(0.94 + r() * 0.12)
      c.toArray(col, i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [])
  const mat = useMemo(() => flat(), [])
  return <mesh geometry={geo} material={mat} receiveShadow />
}

const HOUSES = [['house_c', -26, 9, 0.2], ['house_a', -13, 13, -0.12], ['house_d', 15, 13.5, 0.16], ['house_b', 28, 10.5, -0.2], ['house_a', -39, 3, 0.5], ['house_d', 41, 4, -0.5]]

function Village({ progress }) {
  const v = useVillage(), n = useNature()
  const items = useMemo(() => HOUSES.map(([k, x, z, turn]) => ({ o: v[k].clone(), x, z, y: isleHeight(x, z), turn })), [v])
  const jetty = useMemo(() => Array.from({ length: 6 }, () => v.jetty.clone()), [v])
  const boats = useMemo(() => ({ perahu: v.perahu.clone(), perahu2: v.perahu.clone(), cargo: v.cargo.clone(), tower: v.lighthouse.clone(), keeper: v.keeper.clone() }), [v])
  const leaf = useMemo(() => flat(), [])
  const { trees, palms, bushes, rocks } = useMemo(() => {
    const r = rng(41), out = { trees: [], palms: [], bushes: [], rocks: [] }
    const free = (x, z) => HOUSES.every(([, hx, hz]) => Math.hypot(x - hx, z - hz) > 6.5) && Math.hypot(x, z - 7) > 8
    let guard = 0
    while (out.trees.length < 62 && guard++ < 4000) { const x = (r() - 0.5) * 104, z = -15 + (r() - 0.5) * 58, h = isleHeight(x, z); if (h > 2.7 && free(x, z)) out.trees.push({ x, y: h - 0.2, z, s: 0.62 + r() * 0.62, ry: r() * 6.3, tint: ['#ffffff', '#e4f2d0', '#d3e6b4', '#f3f7dc'][Math.floor(r() * 4)] }) }
    guard = 0
    while (out.palms.length < 24 && guard++ < 4000) { const x = (r() - 0.5) * 112, z = -4 + (r() - 0.5) * 46, h = isleHeight(x, z); if (h > 0.55 && h < 2.4 && free(x, z)) out.palms.push({ x, y: h - 0.1, z, s: 0.95 + r() * 0.6, ry: r() * 6.3, rx: (r() - 0.5) * 0.18 }) }
    guard = 0
    while (out.bushes.length < 40 && guard++ < 4000) { const x = (r() - 0.5) * 108, z = -6 + (r() - 0.5) * 50, h = isleHeight(x, z); if (h > 1.2 && h < 4 && free(x, z)) out.bushes.push({ x, y: h - 0.05, z, s: 1.2 + r() * 1.7, ry: r() * 6.3 }) }
    guard = 0
    while (out.rocks.length < 16 && guard++ < 4000) { const x = (r() - 0.5) * 118, z = 2 + (r() - 0.5) * 50, h = isleHeight(x, z); if (h > -0.5 && h < 1) out.rocks.push({ x, y: h - 0.2, z, s: 0.9 + r() * 1.9, ry: r() * 6.3 }) }
    return out
  }, [])
  const t = useScatter(n.tree_wide, leaf, trees), p = useScatter(n.palm, leaf, palms), b = useScatter(n.bush, leaf, bushes), k = useScatter(n.rock, leaf, rocks)
  const g = useRef(null), a = useRef(null), a2 = useRef(null), c = useRef(null)

  useFrame(({ clock }) => {
    const e = clock.elapsedTime
    g.current.visible = progress.current < 0.5
    if (!g.current.visible) return
    a.current.position.y = Math.sin(e * 1.1) * 0.12; a.current.rotation.z = Math.sin(e * 0.9) * 0.05
    a2.current.position.y = Math.sin(e * 1.2 + 2) * 0.12; a2.current.rotation.z = Math.sin(e * 0.8 + 1) * 0.05
    c.current.position.y = Math.sin(e * 0.8 + 1) * 0.1; c.current.rotation.x = Math.sin(e * 0.7) * 0.02
  })

  return (
    <group ref={g} position={[ISLE.x, 0, ISLE.z]} rotation-y={ISLE.turn}>
      <Terrain />
      {items.map((h, i) => <group key={i} position={[h.x, h.y - 0.15, h.z]} rotation-y={Math.PI + h.turn}><primitive object={h.o} /></group>)}
      <group position={[2, isleHeight(2, 6) - 0.1, 6]} rotation-y={Math.PI}><primitive object={boats.tower} /><primitive object={boats.keeper} /></group>
      {jetty.map((j, i) => <group key={i} position={[21.5, 0.55, 17 + i * 3.95]}><primitive object={j} /></group>)}
      <group ref={a} position={[25.4, 0, 33]} rotation-y={0.1}><primitive object={boats.perahu} /></group>
      <group ref={a2} position={[-4, 0, 30]} rotation-y={1.15}><primitive object={boats.perahu2} /></group>
      <group ref={c} position={[-21, 0, 35]} rotation-y={1.9}><primitive object={boats.cargo} /></group>
      <primitive object={t} /><primitive object={p} /><primitive object={b} /><primitive object={k} />
    </group>
  )
}

// Dolphins cross the open water while the camera swings back from the island to the ship.
function Dolphins({ progress }) {
  const n = useNature(), g = useRef(null)
  const mat = useMemo(() => flat({ color: '#8fb3c9' }), [])
  useFrame(({ clock }) => {
    const p = progress.current
    g.current.visible = p > 0.365 && p < 0.47
    if (!g.current.visible) return
    g.current.children.forEach((d, i) => {
      const c = (clock.elapsedTime * 0.42 + i * 0.29) % 1, a = Math.PI * c
      d.position.set((c - 0.5) * 17 + i * 1.5, Math.sin(a) * 4.4 - 1.5, i * 4.2 - 4)
      d.rotation.set(-Math.atan2(Math.cos(a) * 4.4 * Math.PI, 17), Math.PI / 2, 0, 'YXZ')
    })
  })
  return <group ref={g} position={[58, 0, -12]} rotation-y={0.6}>{[0, 1, 2].map((i) => <mesh key={i} geometry={n.dolphin} material={mat} scale={6.6} />)}</group>
}

// ---------------------------------------------------------------- reef
const CORAL_TINTS = ['#ffa27a', '#ff8f94', '#ffd27f', '#d9a6ff', '#ffb9d8', '#9fead2', '#ffe89c', '#ffffff']
const HEAL = /* glsl */ `
  float heal = smoothstep(0., 1., (uHeal * 22. - vFar) * .35);
  float grey = dot(diffuseColor.rgb, vec3(.34, .33, .33));
  diffuseColor.rgb = mix(vec3(.80, .88, .86) * (.62 + grey * .55), diffuseColor.rgb, heal);`

function coralMaterial(uniforms) {
  const m = flat()
  m.onBeforeCompile = (s) => {
    s.uniforms.uHeal = uniforms.uHeal
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvFar = distance((instanceMatrix * vec4(0., 0., 0., 1.)).xz, vec2(${DOME.x.toFixed(1)}, ${DOME.z.toFixed(1)}));`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHeal; varying float vFar;').replace('#include <color_fragment>', `#include <color_fragment>\n${HEAL}`)
  }
  return m
}

const swimMaterial = (uniforms) => {
  const m = flat()
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uniforms.uTime
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = instanceMatrix[3][0] * 2. + instanceMatrix[3][2];\ntransformed.x += sin(transformed.z * 5.5 + uTime * 7. + ph) * .07 * (.62 - transformed.z);')
  }
  return m
}

const SCHOOLS = [
  { k: 'fish_a', n: 26, r: 8.5, y: 4.2, s: 0.95, sp: 0.16, tint: '#5aa9ff', spread: 2.4 },
  { k: 'fish_b', n: 18, r: 5.6, y: 2.4, s: 0.7, sp: -0.22, tint: '#ffb347', spread: 1.5 },
  { k: 'fish_c', n: 16, r: 12.5, y: 5.6, s: 1.15, sp: 0.11, tint: '#ff7f6b', spread: 2.6 },
]

function School({ geo, mat, cfg, seed }) {
  const { mesh, seats } = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, cfg.n), r = rng(seed), c = new THREE.Color(cfg.tint)
    m.frustumCulled = false
    const s = Array.from({ length: cfg.n }, (_, i) => { m.setColorAt(i, c); return { a: -r() * 1.5, dr: (r() - 0.5) * cfg.spread, dy: (r() - 0.5) * cfg.spread, s: 0.75 + r() * 0.5 } })
    return { mesh: m, seats: s }
  }, [geo, mat, cfg, seed])
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    if (!mesh.parent?.visible) return
    const t = clock.elapsedTime * cfg.sp, dir = Math.sign(cfg.sp)
    seats.forEach((f, i) => {
      const a = t + f.a * dir, R = cfg.r + f.dr + Math.sin(a * 3) * 0.8
      o.position.set(DOME.x + Math.cos(a) * R, BED + cfg.y + f.dy + Math.sin(a * 2 + i) * 0.4, DOME.z + Math.sin(a) * R)
      o.rotation.set(0, -a + (dir > 0 ? 0 : Math.PI), 0); o.scale.setScalar(cfg.s * f.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })
  return <primitive object={mesh} />
}

function Biorock() {
  const bars = useMemo(() => {
    const R = 4.6, m = new THREE.MeshLambertMaterial({ color: '#dcebe6' }), steel = new THREE.MeshLambertMaterial({ color: '#4a5a63' }), g = new THREE.Group()
    const arc = new THREE.TorusGeometry(R, 0.17, 8, 34, Math.PI)
    for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(arc, m); a.rotation.y = (i / 4) * Math.PI; g.add(a) }
    ;[[0.9, 0.44], [0.62, 0.78], [0.26, 0.965]].forEach(([k, y]) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(R * k, 0.07, 6, 44), steel); ring.rotation.x = Math.PI / 2; ring.position.y = R * y; g.add(ring) })
    const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(4.4, 0.3, 0), new THREE.Vector3(8, 0.1, -3), new THREE.Vector3(12, 0.4, -9), new THREE.Vector3(9, 6, -20), new THREE.Vector3(3, 11, -36)])
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 50, 0.07, 6), new THREE.MeshLambertMaterial({ color: '#d23c07' })))
    g.position.copy(DOME).setY(bedHeight(DOME.x, DOME.z) - 0.1)
    return g
  }, [])
  return <primitive object={bars} />
}

function Reef({ progress }) {
  const n = useNature()
  const uniforms = useMemo(() => ({ uHeal: { value: 0 }, uTime: { value: 0 } }), [])
  const mat = useMemo(() => ({ coral: coralMaterial(uniforms), rock: flat(), fish: swimMaterial(uniforms) }), [uniforms])
  const sets = useMemo(() => {
    // the dive path: nothing may grow in front of the lens or between it and the dome
    const eye = { pos: new THREE.Vector3(), look: new THREE.Vector3() }, path = []
    for (let p = 0.63; p < 0.88; p += 0.012) { sampleShot(p, null, eye); path.push([eye.pos.x, eye.pos.z]) }
    const clear = (x, z, tall) => path.every(([cx, cz]) => {
      if (Math.hypot(x - cx, z - cz) < (tall ? 5.6 : 3.6)) return false
      const dx = DOME.x - cx, dz = DOME.z - cz, k = Math.max(0, Math.min(1, ((x - cx) * dx + (z - cz) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(DOME.x, DOME.z) === 0 || Math.hypot(x - cx - dx * k, z - cz - dz * k) > (tall ? 2.6 : 1.1)
    })
    const kinds = ['coral_table', 'coral_stag', 'coral_brain', 'coral_pillar', 'coral_soft', 'coral_lettuce'], r = rng(77), by = Object.fromEntries(kinds.map((k) => [k, []])), rocks = []
    for (let i = 0; i < 190; i++) {
      const k = kinds[Math.floor(r() * kinds.length)], inner = i < 26, a = r() * 6.283, d = inner ? 1 + r() * 4.4 : 5.6 + r() * r() * 18
      const x = DOME.x + Math.cos(a) * d, z = DOME.z + Math.sin(a) * d
      const tall = k === 'coral_pillar' || k === 'coral_stag' || k === 'coral_soft', big = r(), ry = r() * 6.3, tint = CORAL_TINTS[Math.floor(r() * CORAL_TINTS.length)]
      if (!inner && !clear(x, z, tall)) continue
      by[k].push({ x, z, y: bedHeight(x, z) - 0.08, s: ((inner ? 0.7 : 1.15) + big * (inner ? 0.6 : 1.5)) * (k === 'coral_pillar' ? 0.62 : 1), ry, tint })
    }
    for (let i = 0; i < 15; i++) { const a = r() * 6.283, d = 8 + r() * 17, x = DOME.x + Math.cos(a) * d, z = DOME.z + Math.sin(a) * d; if (clear(x, z, true)) rocks.push({ x, z, y: bedHeight(x, z) - 0.3, s: 0.55 + r() * 0.9, ry: r() * 6.3, tint: '#d5e6e4' }) }
    return { by, rocks }
  }, [])
  const corals = useMemo(() => Object.entries(sets.by).map(([k, items]) => {
    const m = new THREE.InstancedMesh(n[k], mat.coral, items.length), o = new THREE.Object3D(), c = new THREE.Color()
    items.forEach((it, i) => { o.position.set(it.x, it.y, it.z); o.rotation.set(0, it.ry, 0); o.scale.setScalar(it.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(it.tint).multiplyScalar(1.12)) })
    m.computeBoundingSphere(); return m
  }), [n, mat, sets])
  const rocks = useScatter(n.reef_rock, mat.rock, sets.rocks)
  const bedGeo = useMemo(() => { const g = new THREE.PlaneGeometry(190, 190, 70, 70).rotateX(-Math.PI / 2).translate(0, 0, 40); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, bedHeight(p.getX(i), p.getZ(i))); return g }, [])
  const bed = useMemo(() => bedMaterial(), [])
  const g = useRef(null), manta = useRef(null), rays = useRef(null)
  const mantaMat = useMemo(() => flat({ color: '#7fb4c9' }), [])

  useFrame(({ clock, camera }) => {
    const p = progress.current, t = clock.elapsedTime
    g.current.visible = p > 0.5
    if (!g.current.visible) return
    rays.current.visible = camera.position.y < 0
    uniforms.uHeal.value = smooth(...T.heal, p); uniforms.uTime.value = t; bed.uniforms.uTime.value = t
    const a = t * 0.09 + 2.2; manta.current.position.set(DOME.x + Math.cos(a) * 15, -4.6 + Math.sin(a * 2) * 0.6, DOME.z + 3 + Math.sin(a) * 11); manta.current.rotation.set(0, -a, Math.sin(t * 1.4) * 0.16)
  })

  return (
    <group ref={g} visible={false}>
      <mesh geometry={bedGeo} material={bed} />
      {corals.map((m, i) => <primitive key={i} object={m} />)}
      <primitive object={rocks} />
      <Biorock />
      {SCHOOLS.map((s, i) => <School key={s.k} geo={n[s.k]} mat={mat.fish} cfg={s} seed={100 + i} />)}
      <group ref={manta}><mesh geometry={n.manta} material={mantaMat} scale={3.4} /></group>
      <Rays group={rays} />
      <Lattice progress={progress} />
    </group>
  )
}

// slanted light curtains under the surface
function Rays({ group }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uTime; varying vec2 vU; void main() { float s = sin(vU.x * 21. + uTime * .3) * .5 + sin(vU.x * 47. - uTime * .22) * .5; float a = smoothstep(.1, 1., s) * smoothstep(0., .25, vU.x) * smoothstep(1., .75, vU.x) * pow(vU.y, 1.6) * .2; gl_FragColor = vec4(.62, .98, .93, a); }',
  }), [])
  useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.elapsedTime })
  return <group ref={group}>{[[-9, 60, 0.25], [6, 66, -0.2], [0, 74, 0.1]].map(([x, z, r], i) => <mesh key={i} material={mat} position={[x, -4.6, z]} rotation={[0, r, 0.24]}><planeGeometry args={[26, 15]} /></mesh>)}</group>
}

// ---------------------------------------------------------------- molecules: calcium and carbonate settle into CaCO3
const BALL = new THREE.SphereGeometry(1, 20, 14)
function Lattice({ progress }) {
  const { balls, sticks, units } = useMemo(() => {
    const r = rng(5), u = []
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) {
      const home = new THREE.Vector3((i - 1.5) * 0.98, (j - 1) * 0.92, (k - 0.5) * 0.98), a = r() * 6.283
      u.push({ ca: (i + j + k) % 2 === 0, home, from: new THREE.Vector3(Math.cos(a) * (2.6 + r() * 3.4), (r() - 0.5) * 4.6, (r() - 0.35) * 4), spin: new THREE.Vector3(r() * 5, r() * 5, r() * 5), d: r() * 0.4 })
    }
    const count = u.reduce((s, x) => s + (x.ca ? 1 : 4), 0)
    const b = new THREE.InstancedMesh(BALL, new THREE.MeshPhongMaterial({ shininess: 90, specular: '#5b6b70' }), count)
    const s = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), new THREE.MeshLambertMaterial({ color: '#dfe9ea' }), u.filter((x) => !x.ca).length * 3)
    b.frustumCulled = s.frustumCulled = false
    const col = { ca: new THREE.Color('#2fb673'), c: new THREE.Color('#2a2f36'), o: new THREE.Color('#e5383b') }
    let n = 0; u.forEach((x) => { if (x.ca) b.setColorAt(n++, col.ca); else { b.setColorAt(n++, col.c); for (let q = 0; q < 3; q++) b.setColorAt(n++, col.o) } })
    return { balls: b, sticks: s, units: u }
  }, [])
  const g = useRef(null)
  const o = useMemo(() => new THREE.Object3D(), []), body = useMemo(() => new THREE.Object3D(), []), w = useMemo(() => new THREE.Matrix4(), [])

  useFrame(({ clock }) => {
    const p = progress.current, show = p > 0.74 && p < T.drain[1] + 0.01
    g.current.visible = show
    if (!show) return
    const t = clock.elapsedTime, k = smooth(...T.bond, p); let n = 0, m = 0
    g.current.scale.setScalar(smooth(0.742, 0.79, p) * 0.74)
    g.current.rotation.set(0.32, -0.5 + p * 9 + Math.sin(t * 0.3) * 0.06, 0)
    units.forEach((u, i) => {
      const e = smooth(u.d, u.d + 0.6, k), f = 1 - e
      body.position.lerpVectors(u.from, u.home, e); body.position.y += Math.sin(t * 0.8 + i) * 0.16 * f
      body.rotation.set(u.spin.x * f + t * 0.35 * f, u.spin.y * f + t * 0.3 * f, u.spin.z * f); body.updateMatrix()
      const put = (mesh, idx) => { o.updateMatrix(); mesh.setMatrixAt(idx, w.multiplyMatrices(body.matrix, o.matrix)) }
      o.rotation.set(0, 0, 0)
      if (u.ca) { o.position.set(0, 0, 0); o.scale.setScalar(0.33); put(balls, n++); return }
      o.position.set(0, 0, 0); o.scale.setScalar(0.17); put(balls, n++)
      for (let q = 0; q < 3; q++) { // carbonate: flat triangle, 120 degrees apart
        const a = (q / 3) * Math.PI * 2 + 0.5
        o.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(0.2); put(balls, n++)
        o.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); o.rotation.set(0, 0, a - Math.PI / 2); o.scale.set(1, 0.4, 1); put(sticks, m++)
      }
    })
    balls.instanceMatrix.needsUpdate = sticks.instanceMatrix.needsUpdate = true
  })
  return <group ref={g} position={[0, -6.9, 48.2]}><primitive object={balls} /><primitive object={sticks} /></group>
}

// ---------------------------------------------------------------- whole world
export default function World({ progress, pose, input, shadows }) {
  const sea = useMemo(() => ({ geo: seaGeometry(), mat: seaMaterial() }), [])
  const sky = useMemo(() => skyMaterial(), [])
  const seaRef = useRef(null), skyRef = useRef(null), sun = useRef(null), hemi = useRef(null)
  const fog = useMemo(() => new THREE.Fog('#d3e8ee', 160, 700), [])
  const tint = useMemo(() => ({ air: new THREE.Color('#d3e8ee'), sea: new THREE.Color('#167d8d'), sunAir: new THREE.Color('#fff0d6'), sunSea: new THREE.Color('#bff4ee') }), [])

  useFrame(({ scene, camera, clock }) => {
    const p = progress.current, under = camera.position.y < 0 ? 1 : 0, t = clock.elapsedTime
    scene.fog ??= fog
    sea.mat.uniforms.uTime.value = sky.uniforms.uTime.value = t
    sea.mat.uniforms.uUnder.value = sky.uniforms.uUnder.value = under
    seaRef.current.position.set(camera.position.x, 0, camera.position.z)
    skyRef.current.position.copy(camera.position)
    fog.color.copy(under ? tint.sea : tint.air); fog.near = under ? 7 : 160; fog.far = under ? 52 : 700
    sun.current.color.copy(under ? tint.sunSea : tint.sunAir); sun.current.intensity = under ? 2.1 : 3.1
    hemi.current.intensity = under ? 1.9 : 1.55
    // the shadow camera follows the place the shot looks at
    const focus = p > 0.22 && p < 0.42 ? isleToWorld(4, 8) : null
    sun.current.target.position.set(focus ? focus.x : 0, 0, focus ? focus.z : under ? DOME.z : 0)
    sun.current.target.updateMatrixWorld()
    sun.current.position.copy(sun.current.target.position).add(SUN)
    const s = focus ? 46 : 22, c = sun.current.shadow.camera
    if (shadows && c.right !== s) { c.left = c.bottom = -s; c.right = c.top = s; c.updateProjectionMatrix() }
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={['#eaf6ff', '#b79a68', 1.55]} />
      <directionalLight ref={sun} castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-camera-far={150} shadow-bias={-0.0006} shadow-normalBias={0.08} />
      <mesh ref={skyRef} material={sky} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[500, 32, 20]} /></mesh>
      <mesh ref={seaRef} geometry={sea.geo} material={sea.mat} frustumCulled={false} />
      <Ship progress={progress} pose={pose} input={input} />
      <Village progress={progress} />
      <Dolphins progress={progress} />
      <Reef progress={progress} />
    </>
  )
}
const SUN = new THREE.Vector3(-36, 50, 51)
