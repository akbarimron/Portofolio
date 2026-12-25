import { Suspense, useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { Canvas, advance, createPortal, useFrame, useThree } from '@react-three/fiber'
import World from '../../src/components/voyage/World'
import { Lights } from '../../src/components/voyage/Held'
import { cloneShip, useShip } from '../../src/components/voyage/models'
import { buildStick } from '../../src/components/voyage/stick'
import { FPS, H, SHUTTER, W, steps } from './kit'
import { Letters } from './letters'
import { REEF, SEA, STICK, float, stage, stick, surface, view } from './sea-shots'

// The 3D of the sea chapter: the ship on the fingertip, the voyage and the controller. Everything is
// a function of `now.T`, the second of film. window.strip(n, samples) returns film frame n as WebP,
// see-through wherever paper belongs behind it.
export const now = { T: 0 }
const progress = { current: 0.18 }, input = { current: { x: 0, y: 0 } }
const pose = { apply(o) { const v = float(now.T); o.position.set(0, v.y, 0); o.rotation.set(v.rx, v.ry, v.rz, 'YXZ') } }

function Held() {
  const gltf = useShip(), ship = useMemo(() => cloneShip(gltf), [gltf]), g = useRef(null)
  useFrame(() => pose.apply(g.current))
  return <><Lights /><group ref={g}><primitive object={ship} /></group></>
}
function Bench() {
  const st = useMemo(() => buildStick(), []), g = useRef(null)
  useFrame(() => { const v = stick(now.T); st.set(v.open, v.x, v.y); g.current.position.fromArray(v.pos); g.current.rotation.set(...v.rot); g.current.scale.setScalar(v.scale) })
  return <><Lights /><group ref={g}><primitive object={st.root} /></group></>
}

function Director() {
  const { camera, gl } = useThree()
  const [held, world, bench] = useMemo(() => [new THREE.Scene(), new THREE.Scene(), new THREE.Scene()], [])
  const benchCam = useMemo(() => { const c = new THREE.PerspectiveCamera(35, W / H, 0.5, 200); c.position.set(0, 0, 42); return c }, [])
  const look = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => { gl.autoClear = false }, [gl])
  useFrame(() => {
    const v = view(now.T); progress.current = stage(now.T)
    camera.position.fromArray(v.pos); camera.up.set(0, 1, 0); camera.lookAt(look.fromArray(v.look)); camera.rotateZ(v.roll)
    camera.fov = v.fov; camera.aspect = W / H; camera.near = 0.12; camera.far = 1400; camera.updateProjectionMatrix()
  }, -1)
  useFrame(() => {
    const T = now.T, y = T < SEA ? H : Math.round(Math.min(H, Math.max(0, surface(T))))
    gl.setScissorTest(false); gl.setClearColor(0x000000, 0); gl.clear(); gl.setScissorTest(true)
    if (T >= STICK) { gl.setScissor(0, 0, W, H); gl.render(bench, benchCam); return }
    if (y > 0 && T < REEF) { gl.setScissor(0, H - y, W, y); gl.render(held, camera) }
    if (y < H) { gl.setScissor(0, 0, W, H - y); gl.render(world, camera) }
    gl.setScissorTest(false)
  }, 1)
  return (
    <>
      {createPortal(<Held />, held)}
      {createPortal(<><World progress={progress} pose={pose} input={input} shadows /><Letters now={now} /></>, world)}
      {createPortal(<Bench />, bench)}
      <Loaded />
    </>
  )
}
function Loaded() { useEffect(() => { window.ready = true }, []); return null }

const mix = document.createElement('canvas'); mix.width = W; mix.height = H
const sum = mix.getContext('2d')
window.strip = async (n, base = 1) => {
  const samples = steps(n / FPS, base)
  const c = document.querySelector('#root canvas')
  sum.globalCompositeOperation = 'copy'; sum.globalAlpha = 1; sum.clearRect(0, 0, W, H); sum.globalCompositeOperation = 'lighter'
  for (let k = 0; k < samples; k++) {
    now.T = n / FPS + (k / samples) * (SHUTTER / FPS); advance(100 + now.T)
    sum.globalAlpha = 1 / samples; sum.drawImage(c, 0, 0)
  }
  const b = await new Promise((r) => mix.toBlob(r, 'image/webp', 0.94)), a = new Uint8Array(await b.arrayBuffer())
  let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768))
  return btoa(s)
}
document.fonts.load('900 100px "Outfit Variable"').then(() => createRoot(document.getElementById('root')).render(
  <Canvas frameloop="never" dpr={1} shadows="percentage" flat gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping }} camera={{ fov: 35, near: 0.1, far: 1400 }} style={{ width: W, height: H }}>
    <Suspense fallback={null}><Director /></Suspense>
  </Canvas>,
))
