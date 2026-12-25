import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { cloneShip, useShip } from './models'
import { buildStick } from './stick'
import { KEEL, T, smooth } from './world'
import vault from '../../data/vault3d.json'

// The notes of the AI Tools folder with their real links, as a ball of beads.
function buildGraph() {
  const g = new THREE.Group(), ids = []
  for (let i = 0; i < vault.nodes.length / 5; i++) if (vault.nodes[i * 5 + 4] === 1 && vault.nodes[i * 5 + 3] > 1) ids.push(i)
  const at = new Map(), c = new THREE.Vector3()
  ids.forEach((i, n) => { // spread on a sphere so the shape reads at a glance, hubs further in
    const y = 1 - ((n + 0.5) / ids.length) * 2, a = n * 2.39996, r = Math.sqrt(1 - y * y), k = 6.4 - Math.min(3.4, vault.nodes[i * 5 + 3] * 0.13)
    at.set(i, new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(k))
  })
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhongMaterial({ shininess: 60, specular: '#666666' }), ids.length), o = new THREE.Object3D()
  const col = [new THREE.Color('#d23c07'), new THREE.Color('#1b1611')]
  ids.forEach((i, n) => { const d = vault.nodes[i * 5 + 3]; o.position.copy(at.get(i)); o.scale.setScalar(0.2 + Math.min(0.62, d * 0.024)); o.updateMatrix(); beads.setMatrixAt(n, o.matrix); beads.setColorAt(n, col[d > 9 ? 0 : 1]) })
  const line = []
  for (let e = 0; e < vault.edges.length; e += 2) { const a = at.get(vault.edges[e]), b = at.get(vault.edges[e + 1]); if (a && b) line.push(...a.toArray(), ...b.toArray()) }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(line, 3))
  g.add(beads, new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#7d7165', transparent: true, opacity: 0.6 })))
  g.children.forEach((m) => { m.position.y = 6.6 })
  void c
  return g
}

function buildKettlebell() {
  const g = new THREE.Group(), iron = new THREE.MeshPhongMaterial({ color: '#2b292c', specular: '#5d5a60', shininess: 34 })
  const pts = [[0, 0], [2.7, 0], [3.1, 0.3]]; for (let i = 0; i <= 18; i++) { const a = -0.95 + (i / 18) * 2.35; pts.push([Math.cos(a) * 4.1, 3.7 + Math.sin(a) * 4.1]) }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48), iron))
  const h = new THREE.CatmullRomCurve3([[-2, 6.4, 0], [-3.05, 8.6, 0], [-2.5, 10.7, 0], [0, 11.5, 0], [2.5, 10.7, 0], [3.05, 8.6, 0], [2, 6.4, 0]].map((p) => new THREE.Vector3(...p)))
  g.add(new THREE.Mesh(new THREE.TubeGeometry(h, 60, 0.78, 16), iron))
  const band = new THREE.Mesh(new THREE.TorusGeometry(4.06, 0.24, 12, 60).rotateX(Math.PI / 2), new THREE.MeshPhongMaterial({ color: '#d23c07', specular: '#ffb79a', shininess: 50 })); band.position.y = 3.7; band.scale.y = 1.7; g.add(band)
  return g
}

export const Lights = () => (
  <>
    <hemisphereLight args={['#ffffff', '#cdb79a', 1.7]} />
    <directionalLight position={[-30, 44, 40]} intensity={2.6} color="#fff3df" />
    <directionalLight position={[30, 10, -26]} intensity={1.1} color="#ffd9c4" />
  </>
)

// What the character balances on his fingertip: 0 ship, 1 controller, 2 graph, 3 kettlebell.
export function Fingertip({ progress, pose, pick, spin }) {
  const gltf = useShip()
  const ship = useMemo(() => cloneShip(gltf), [gltf])
  const props = useMemo(() => {
    const st = buildStick(); st.set(0)
    const s = new THREE.Group(); st.root.scale.setScalar(1.05); st.root.rotation.x = -0.42; st.root.position.y = 5.6; s.add(st.root)
    return [s, buildGraph(), buildKettlebell()]
  }, [])
  const g = useRef(null), refs = useRef([]), size = useRef([0, 0, 0, 0])

  useFrame(({ clock }, dt) => {
    const p = progress.current
    if (p > 0.16) return
    const want = p > 0.012 ? 0 : pick.current
    size.current = size.current.map((v, i) => { const to = i === want ? 1 : 0; return v + (to - v) * Math.min(1, dt * (to ? 7 : 12)) })
    pose.apply(g.current, p, clock.elapsedTime)
    const k = size.current[0]; g.current.scale.setScalar(Math.max(0.001, k)); g.current.position.y += KEEL * (1 - k)
    refs.current.forEach((r, i) => { const s = size.current[i + 1]; r.visible = s > 0.02; r.scale.setScalar(Math.max(0.001, s)); r.rotation.y = spin.current.angle + (1 - s) * 2.4 })
  })

  return (
    <>
      <Lights />
      <group ref={g}><primitive object={ship} /></group>
      {props.map((o, i) => <group key={i} ref={(r) => { refs.current[i] = r }} position={[0, KEEL + 0.1, 0]}><primitive object={o} /></group>)}
    </>
  )
}

// End of the voyage: the real controller, taken apart by scrolling.
export function Bench({ progress, input, narrow }) {
  const st = useMemo(() => buildStick(), [])
  const g = useRef(null)
  useEffect(() => { st.set(0) }, [st])
  useFrame(({ clock }) => {
    const p = progress.current
    if (p < 0.86) return
    const come = smooth(0.875, 0.945, p), open = smooth(...T.open, p), t = clock.elapsedTime
    st.set(open, input.current.x, input.current.y)
    const x = narrow ? 0 : 7.2, y = narrow ? 4.4 : 0
    g.current.position.set(x, y + (1 - come) * 22 + Math.sin(t * 0.9) * 0.12, 0)
    g.current.rotation.set(-0.62 + (1 - come) * 1.5 - open * 0.24 + input.current.y * 0.1, -0.46 + (1 - come) * 2.4 + open * 1.0 + input.current.x * 0.16, 0.05 - open * 0.1)
    g.current.scale.setScalar((narrow ? 0.72 : 1) * (1 - open * 0.16))
  })
  return <><Lights /><group ref={g}><primitive object={st.root} /></group></>
}
