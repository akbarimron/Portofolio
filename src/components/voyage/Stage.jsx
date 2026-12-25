import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import World from './World'
import { Bench, Fingertip } from './Held'
import { KEEL, SHOTS, sampleShot, smooth } from './world'

// One canvas, three small worlds: the object on the fingertip (over paper), the sea, and the
// workbench with the controller (over paper again). The ember bar is the border between paper
// and sea, so each frame is drawn in two bands that never overlap.
const FROM = new THREE.Vector3(-20, 5.6, 25).normalize() // where the hero camera looks from
const FIX = import.meta.env.DEV && new URLSearchParams(window.location.search).has('sharp')

function Warm({ scene, onReady }) {
  const { gl, camera } = useThree()
  useEffect(() => {
    let alive = true
    gl.compileAsync(scene, camera).catch(() => {}).then(() => alive && onReady())
    return () => { alive = false }
  }, [gl, camera, scene, onReady])
  return null
}

function Director({ api, coarse, onHeld, onWorld }) {
  const { camera, gl, size } = useThree()
  const held = useMemo(() => new THREE.Scene(), [])
  const world = useMemo(() => new THREE.Scene(), [])
  const bench = useMemo(() => new THREE.Scene(), [])
  const benchCam = useMemo(() => new THREE.PerspectiveCamera(35, 1, 0.5, 200), [])
  const [sea, setSea] = useState(false) // the sea loads after the hero is on screen
  const shot = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 35, sx: 0, sy: 0 }), [])
  const first = useMemo(() => ({ at: 0, pos: [0, 0, 1], look: [0, 0, 0], fov: 35, shift: [0, 0] }), [])
  const v = useMemo(() => ({ right: new THREE.Vector3(), up: new THREE.Vector3(), off: new THREE.Vector3() }), [])
  const q = useRef({ dpr: Math.min(window.devicePixelRatio || 1, coarse ? 1.35 : 1.5), slow: 0 })
  const narrow = size.width < 768

  useEffect(() => { gl.autoClear = false; gl.info.autoReset = true }, [gl])
  useEffect(() => { const id = setTimeout(() => setSea(true), 900); return () => clearTimeout(id) }, [])
  useEffect(() => { benchCam.position.set(0, 0, narrow ? 46 : 42); benchCam.aspect = size.width / size.height; benchCam.updateProjectionMatrix() }, [benchCam, size, narrow])

  // before anything else: read the scroll, then place the camera
  useFrame((_, dt) => {
    api.tick(Math.min(dt, 0.12))
    const p = api.progress.current
    const { x, y, len } = api.finger.current
    // hero shot: the keel point must land exactly on the fingertip
    const aspect = size.width / size.height, half = Math.tan((17.5 * Math.PI) / 180), D = (18.5 * size.height) / (2 * half * len)
    v.right.set(0, 1, 0).cross(FROM).normalize(); v.up.crossVectors(FROM, v.right)
    v.off.set(0, KEEL, 0).addScaledVector(v.right, -x * half * D * aspect).addScaledVector(v.up, -y * half * D)
    v.off.toArray(first.look); v.off.addScaledVector(FROM, D).toArray(first.pos)

    sampleShot(p, first, shot)
    camera.position.copy(shot.pos); camera.up.set(0, 1, 0); camera.lookAt(shot.look); api.eye.y = shot.pos.y
    // portrait screens see less to the sides: widen the lens instead of cropping the subject
    const k = p < SHOTS[1].at ? smooth(0.03, SHOTS[1].at, p) : 1, widen = Math.pow(Math.max(1, 1.45 / aspect), 0.56 * k)
    camera.fov = (Math.atan(Math.tan((shot.fov * Math.PI) / 360) * widen) * 360) / Math.PI
    camera.aspect = aspect; camera.near = 0.12; camera.far = 1400
    const sx = narrow ? 0 : shot.sx, sy = narrow ? -0.13 * k * (shot.sx ? 1 : 0) : shot.sy
    camera.setViewOffset(size.width, size.height, -sx * size.width, sy * size.height, size.width, size.height)
  }, -1)

  // after every scene has moved: draw paper band and sea band
  useFrame((_, dt) => {
    const s = q.current
    if (!FIX) { // step the resolution down on slow graphics chips, never mid-frame
      if (dt < 0.25) s.slow = dt > 0.024 ? s.slow + 1 : Math.max(0, s.slow - 2)
      if (s.slow > 26 && s.dpr > 0.72) { s.dpr = Math.max(0.7, s.dpr - 0.2); s.slow = 0 }
    }
    if (Math.abs(gl.getPixelRatio() - s.dpr) > 0.001) gl.setPixelRatio(s.dpr)
    const p = api.progress.current, e = api.edge.current, W = size.width, H = size.height, band = Math.round(e * H)
    gl.setScissorTest(false); gl.setClearColor(0x000000, 0); gl.clear()
    gl.setScissorTest(true)
    if (band < H && (p < 0.16 || p > 0.86)) {
      gl.setScissor(0, band, W, H - band)
      if (p < 0.16) gl.render(held, camera)
      else gl.render(bench, benchCam)
    }
    if (band > 0 && sea) { gl.setScissor(0, 0, W, band); gl.render(world, camera) }
    gl.setScissorTest(false)
  }, 1)

  return (
    <>
      {createPortal(<Suspense fallback={null}><Fingertip progress={api.progress} pose={api.pose} pick={api.pick} spin={api.spin} /><Warm scene={held} onReady={onHeld} /></Suspense>, held)}
      {sea && createPortal(<Suspense fallback={null}><World progress={api.progress} pose={api.pose} input={api.input} shadows={!coarse} /><Warm scene={world} onReady={onWorld} /></Suspense>, world)}
      {createPortal(<Bench progress={api.progress} input={api.input} narrow={narrow} />, bench)}
    </>
  )
}

export default function Stage({ api, active, onHeld, onWorld }) {
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, [])
  return (
    <Canvas
      aria-hidden="true"
      className="pointer-events-none!"
      style={{ position: 'absolute', inset: 0 }}
      frameloop={active ? 'always' : 'never'}
      shadows={coarse ? false : 'percentage'}
      dpr={1}
      camera={{ fov: 35, near: 0.12, far: 1400, position: [0, 0, 90] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.NoToneMapping }}
      flat
    >
      <Director api={api} coarse={coarse} onHeld={onHeld} onWorld={onWorld} />
    </Canvas>
  )
}
