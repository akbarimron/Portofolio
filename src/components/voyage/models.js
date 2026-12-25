import * as THREE from 'three'
import { useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import shipUrl from '../../assets/models/ship.glb?url'
import villageUrl from '../../assets/models/village.glb?url'
import natureUrl from '../../assets/models/nature.glb?url'

export const SHIP = shipUrl

// materials are shared by every model; the vertex colours carry the paint
export const mats = {
  paint: new THREE.MeshLambertMaterial({ vertexColors: true }),
  metal: new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#8a949c' }),
  glass: new THREE.MeshPhongMaterial({ color: '#9fcfdd', transparent: true, opacity: 0.34, shininess: 120, specular: '#ffffff', side: THREE.DoubleSide, depthWrite: false }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
}

const dress = (root) => {
  root.traverse((o) => {
    if (!o.isMesh) return
    const m = mats[o.material.name]
    if (m) { o.material = m; o.userData.coat = m }
    else if (o.userData.coat) o.material = o.userData.coat
    o.castShadow = o.material !== mats.glass
    o.receiveShadow = true
  })
  return root
}

const parts = (gltf) => { const map = {}; dress(gltf.scene).children.forEach((o) => { map[o.name] = o }); return map }

// The hull stripe is painted by height instead of per vertex: crisp at any distance.
// The ship's name is projected onto both sides of the bow by the same shader.
const span = { uS: { value: new THREE.Vector3(1, 1, 1) }, uT: { value: new THREE.Vector3() }, uName: { value: null } }
function nameTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 160); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.font = '800 128px "Outfit Variable", sans-serif'; x.fillText('KM MARITIM I', 512, 86)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4
  return t
}
const hullPaint = new THREE.MeshLambertMaterial({ vertexColors: true })
hullPaint.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, span)
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uS, uT; varying vec3 vHull;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHull = position * uS + uT;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHull; uniform sampler2D uName;').replace('#include <color_fragment>', `#include <color_fragment>
    float hy = vHull.y, w = fwidth(hy);
    if (hy < .5 && hy > -1.55) {
      vec3 c = mix(vec3(.40, .045, .03), vec3(.004, .03, .09), smoothstep(-.1 - w, -.1 + w, hy));
      diffuseColor.rgb = mix(c, vec3(.79, .81, .79), smoothstep(.2 - w, .2 + w, hy));
    }
    vec2 tag = vec2((vHull.z - 7.2) / 4.6 * (vHull.x < 0. ? 1. : -1.) + .5, (hy - 1.62) / .72 + .5);
    if (tag.x > 0. && tag.x < 1. && tag.y > 0. && tag.y < 1.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.004, .03, .09), texture2D(uName, tag).r);`)
}

export const useShip = () => useLoader(GLTFLoader, shipUrl)
export function cloneShip(gltf) {
  const s = dress(gltf.scene.clone(true)), hull = s.getObjectByName('hull')
  span.uS.value.copy(hull.scale); span.uT.value.copy(hull.position); span.uName.value ??= nameTexture()
  hull.traverse((o) => { if (o.isMesh && o.material === mats.paint) o.material = hullPaint })
  return s
}

let village
export const useVillage = () => { const g = useLoader(GLTFLoader, villageUrl); village ??= parts(g); return village }

// Instanced meshes need plain geometry: undo the quantisation stored in the file.
function bake(mesh) {
  const src = mesh.geometry, p = src.attributes.position, out = new Float32Array(p.count * 3), v = new THREE.Vector3()
  mesh.updateWorldMatrix(true, false)
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld); v.toArray(out, i * 3) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(out, 3))
  g.setAttribute('color', src.attributes.color)
  g.setIndex(src.index)
  if (/fish|manta|dolphin|whale/.test(mesh.name)) { // darker source colours: lift them so the tint shows
    const c = src.attributes.color, light = new Float32Array(c.count * 3)
    for (let i = 0; i < c.count; i++) { light[i * 3] = 0.42 + c.getX(i) * 0.75; light[i * 3 + 1] = 0.42 + c.getY(i) * 0.75; light[i * 3 + 2] = 0.42 + c.getZ(i) * 0.75 }
    g.setAttribute('color', new THREE.BufferAttribute(light, 3))
  }
  return g
}

let nature
export function useNature() {
  const g = useLoader(GLTFLoader, natureUrl)
  if (!nature) { nature = {}; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh) nature[o.name] = bake(o) }) }
  return nature
}
