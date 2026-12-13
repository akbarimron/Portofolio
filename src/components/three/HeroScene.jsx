import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import KnowledgeGraph from './KnowledgeGraph'

// Real-time 3D layers for the hero (and the contact finale).
//  back:   chrome, glass and ember objects around the title, an Obsidian-style
//          knowledge graph of the skills behind them, and a dust field
//  front:  two large out-of-focus objects close to the lens at the bottom corners
//  finale: a calmer version of `back` for the contact section
// Pointer and scroll are read from refs owned by the caller, so the canvases never
// need pointer events (they stay click-through) and React never re-renders per frame.

const EMBER = '#ff5a1f'
const SKY = '#ff5c93' // pink glass and fill light (no blue in this palette)
const CHROME = '#efe6dc'
const NAVY = '#2a211a' // dark keycap
const DUST = '#b9a48f'

function Environment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const rt = pm.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = rt.texture
    scene.environmentIntensity = 0.95
    return () => {
      scene.environment = null
      rt.dispose()
      pm.dispose()
    }
  }, [gl, scene])
  return null
}

// One floating object: bobs, spins, and drifts with scroll at its own depth speed.
function Floater({ position, speed = 1, spin = [0.2, 0.3, 0], bob = 0.25, depth = 1, input, children }) {
  const ref = useRef()
  const seed = useMemo(() => Math.random() * 10, [])
  useFrame((s, dt) => {
    const m = ref.current
    const t = s.clock.elapsedTime * speed + seed
    const p = input.current.progress
    m.position.set(
      position[0],
      position[1] + Math.sin(t) * bob + p * 3.2 * depth,
      position[2] + p * 2 * depth,
    )
    m.rotation.x += spin[0] * dt
    m.rotation.y += spin[1] * dt
    m.rotation.z += spin[2] * dt
  })
  return <group ref={ref} position={position}>{children}</group>
}

function Dust({ count = 520, input }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18
      pos[i * 3 + 2] = -Math.random() * 16 + 2
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [count])
  useFrame((s, dt) => {
    ref.current.rotation.y += dt * 0.015
    ref.current.position.y = input.current.progress * 2
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color={DUST} size={0.035} sizeAttenuation transparent opacity={0.6} depthWrite={false} />
    </points>
  )
}

// The camera follows the pointer a little (parallax) and dollies in as the hero scrolls away.
function Rig({ input, dolly = 3, sway = 0.6 }) {
  const { camera } = useThree()
  const look = useMemo(() => new THREE.Vector3(0, 0, 0), [])
  useFrame(() => {
    const { x, y, progress } = input.current
    camera.position.x += (x * sway - camera.position.x) * 0.05
    camera.position.y += (y * sway * 0.6 - camera.position.y) * 0.05
    camera.position.z += (12 - progress * dolly - camera.position.z) * 0.08
    camera.lookAt(look)
  })
  return null
}

// Spread objects toward the screen edges on wide screens, pull them in on narrow ones.
function useSpread() {
  const aspect = useThree((s) => s.size.width / s.size.height)
  return Math.min(1.25, Math.max(0.5, aspect / 1.6))
}

// Positions per layout: `center` frames a centered title (hero), `right` keeps the
// left column clear for left-aligned page titles.
const SPOTS = {
  center: { knot: [-5.6, 0.4, -3], gem: [5.8, 0.9, -4], ring: [4.3, -2.1, -1.2], keycap: [-4.2, -2.4, -0.8], octa: [-3.4, 4.6, -8], ball: [3.4, 4.2, -9] },
  right: { knot: [5.2, 2.6, -4], gem: [6.4, -0.6, -5], ring: [4.4, -2.5, -1.2], keycap: [3.2, 3.9, -6], octa: [-1.6, 4.9, -9], ball: [7.2, 3.6, -9] },
}
const at = (v, k) => [v[0] * k, v[1], v[2]]

function BackObjects({ input, layout = 'center' }) {
  const k = useSpread()
  const P = SPOTS[layout]
  const keycap = useMemo(() => new RoundedBoxGeometry(1.1, 1.1, 0.55, 5, 0.18), [])
  return (
    <>
      {/* chrome knot, upper left */}
      <Floater position={at(P.knot, k)} spin={[0.15, 0.25, 0]} depth={1.2} input={input}>
        <mesh scale={0.62}>
          <torusKnotGeometry args={[1, 0.3, 200, 32]} />
          <meshStandardMaterial color={CHROME} metalness={1} roughness={0.12} />
        </mesh>
      </Floater>
      {/* glass gem, upper right */}
      <Floater position={at(P.gem, k)} spin={[0.2, -0.3, 0.1]} speed={0.8} depth={1.4} input={input}>
        <mesh scale={1.05}>
          <icosahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial color={SKY} metalness={0.1} roughness={0.05} transmission={0.92} thickness={1.4} ior={1.5} clearcoat={1} attenuationColor={SKY} attenuationDistance={2} />
        </mesh>
      </Floater>
      {/* ember ring (a film reel, simplified), right */}
      <Floater position={at(P.ring, k)} spin={[0.35, 0.1, 0]} speed={1.1} depth={0.9} input={input}>
        <mesh scale={0.75}>
          <torusGeometry args={[1, 0.34, 48, 120]} />
          <meshPhysicalMaterial color={EMBER} metalness={0.35} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} emissive={EMBER} emissiveIntensity={0.18} />
        </mesh>
      </Floater>
      {/* keycap, left */}
      <Floater position={at(P.keycap, k)} spin={[0.25, 0.35, 0.05]} speed={0.9} depth={0.9} input={input}>
        <mesh geometry={keycap}>
          <meshPhysicalMaterial color={NAVY} metalness={0.2} roughness={0.35} clearcoat={1} clearcoatRoughness={0.15} />
        </mesh>
        <mesh position={[0, 0, 0.29]}>
          <planeGeometry args={[0.5, 0.08]} />
          <meshBasicMaterial color={EMBER} toneMapped={false} />
        </mesh>
      </Floater>
      {/* small accents */}
      <Floater position={at(P.octa, k)} spin={[0.4, 0.4, 0]} bob={0.35} depth={1.6} input={input}>
        <mesh scale={0.4}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={EMBER} metalness={0.6} roughness={0.25} />
        </mesh>
      </Floater>
      <Floater position={at(P.ball, k)} spin={[0.1, 0.5, 0.2]} bob={0.3} depth={1.2} input={input}>
        <mesh scale={0.45}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshStandardMaterial color={CHROME} metalness={1} roughness={0.05} />
        </mesh>
      </Floater>
      {/* the skill graph sits far behind everything, like the void's own map */}
      {layout === 'right'
        ? <KnowledgeGraph input={input} position={[6.8, 1.8, -12]} scale={0.8} labelOpacity={0.55} />
        : <KnowledgeGraph input={input} position={[0, 2.8, -13]} scale={1.45} labelOpacity={0.42} />}
    </>
  )
}

function FrontObjects({ input }) {
  const k = useSpread()
  return (
    <>
      <Floater position={[-3.9 * k, -2.5, 4]} spin={[0.1, 0.2, 0]} bob={0.15} depth={2.6} input={input}>
        <mesh scale={1.15}>
          <sphereGeometry args={[1, 64, 64]} />
          <meshStandardMaterial color={CHROME} metalness={1} roughness={0.08} />
        </mesh>
      </Floater>
      <Floater position={[4.1 * k, -2.3, 3.4]} spin={[0.2, 0.15, 0.1]} bob={0.2} depth={2.8} input={input}>
        <mesh scale={0.95} rotation={[1.1, 0.3, 0]}>
          <torusGeometry args={[1, 0.38, 48, 120]} />
          <meshPhysicalMaterial color={EMBER} metalness={0.35} roughness={0.2} clearcoat={1} emissive={EMBER} emissiveIntensity={0.15} />
        </mesh>
      </Floater>
    </>
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[7, 1, 4]} intensity={120} color={EMBER} />
      <pointLight position={[-7, 3, 3]} intensity={90} color={SKY} />
      <directionalLight position={[0, 6, 6]} intensity={1.6} />
    </>
  )
}

export default function HeroScene({ layer = 'back', input, active = true, still = false, onReady }) {
  const front = layer === 'front'
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={!active ? 'never' : still ? 'demand' : 'always'}
      camera={{ position: [0, 0, 12], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
        onReady?.()
      }}
      style={{ pointerEvents: 'none' }}
    >
      <Environment />
      <Lights />
      <Rig input={input} dolly={front ? 5 : 3} sway={front ? 1.2 : 0.6} />
      {front ? <FrontObjects input={input} /> : (
        <>
          <BackObjects input={input} layout={layer === 'center' || layer === 'back' ? 'center' : 'right'} />
          <Dust input={input} count={layer === 'finale' ? 360 : 520} />
        </>
      )}
    </Canvas>
  )
}
