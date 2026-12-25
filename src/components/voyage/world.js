import * as THREE from 'three'
import { T, clamp, mix, smooth } from './timing'

export { T, clamp, mix, smooth }

// Shared numbers of the voyage world (metres, sea level y = 0, ship at the origin, bow to +Z).
export const ISLE = { x: 88, z: -88, turn: -Math.PI / 4 } // local +Z (the beach) faces the ship
export const BED = -11 // sea floor
export const DOME = new THREE.Vector3(0, BED, 52) // Biorock frame
export const KEEL = -1.95 // lowest point of the hull: this is what rests on the fingertip

// small repeatable random generator, so the island looks the same on every visit
export function rng(seed) {
  let s = seed
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

const bump = (x, z) => Math.sin(x * 0.13 + 1.7) * Math.cos(z * 0.17) * 0.5 + Math.sin(x * 0.31 - z * 0.23) * 0.25

// island height in its own coordinates; negative = below the sea
export function isleHeight(x, z) {
  const r = Math.hypot(x / 66, (z + 15) / 36) + bump(x, z) * 0.05
  if (r > 1) return Math.max(-9, (1 - r) * 24)
  const d = 1 - r
  return d * 3.4 + smooth(0.34, 0.8, d) * 11 + bump(x * 1.6, z * 1.6) * smooth(0.3, 0.6, d) * 1.8
}

export function isleToWorld(x, z, out = new THREE.Vector3()) {
  const c = Math.cos(ISLE.turn), s = Math.sin(ISLE.turn)
  return out.set(ISLE.x + x * c + z * s, isleHeight(x, z), ISLE.z - x * s + z * c)
}

export const bedHeight = (x, z) => BED + Math.sin(x * 0.21) * Math.cos(z * 0.18) * 0.55 + Math.sin(x * 0.07 + z * 0.09) * 0.8

// Camera shots. `at` is the scroll position inside the voyage (0..1), `via` bends the path,
// `shift` moves the subject away from the caption (fraction of the screen, right/up positive).
// The first shot is replaced at runtime: it puts the ship on the character's fingertip.
export const SHOTS = [
  { at: 0.0, pos: [-20, 9, 24], look: [0, 3, 0], fov: 35, shift: [0, 0] },
  { at: 0.15, pos: [-32, 8.4, 27], look: [0, 3.2, 0.5], fov: 36, shift: [0.18, 0.03] },
  { at: 0.215, pos: [-37, 6, 11], look: [0, 3.2, 0], fov: 36, shift: [0.18, 0.03] },
  { at: 0.31, pos: [47, 13, -37], look: [88, 5.5, -86], fov: 40, shift: [-0.12, 0], via: [-4, 30, 2] },
  { at: 0.375, pos: [59, 8.4, -57], look: [92, 6, -84], fov: 42, shift: [-0.12, 0] },
  { at: 0.44, pos: [13, 19, -25], look: [0, 3.4, 1.5], fov: 38, shift: [0.04, 0], via: [38, 25, -52], turn: 1 },
  { at: 0.485, pos: [0, 4.35, -2.0], look: [0, 3.65, 3], fov: 58, shift: [0.13, 0], via: [1.5, 14, -9] },
  { at: 0.55, pos: [0, 4.22, -1.2], look: [0, 3.65, 3], fov: 54, shift: [0.13, 0] },
  { at: 0.65, pos: [2.5, -6.4, 27], look: [0, -9, 48], fov: 50, shift: [-0.14, 0], via: [0, 8.4, 15.5] },
  { at: 0.735, pos: [-8.5, -7.9, 41], look: [0.5, -8.9, 52], fov: 48, shift: [-0.14, 0] },
  { at: 0.8, pos: [1.6, -7.4, 42.2], look: [0, -7.1, 50], fov: 44, shift: [0.15, 0] },
  { at: 0.87, pos: [0.6, -7.1, 43.4], look: [0, -7.0, 50], fov: 44, shift: [0.15, 0] },
  { at: 1.0, pos: [0.6, -7.1, 43.4], look: [0, -7.0, 50], fov: 44, shift: [0.15, 0] },
]

const a = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3()
export function sampleShot(p, first, out) {
  let i = 0
  while (i < SHOTS.length - 2 && p > SHOTS[i + 1].at) i++
  const s = i === 0 && first ? first : SHOTS[i]
  const e = SHOTS[i + 1]
  const t = clamp((p - SHOTS[i].at) / (e.at - SHOTS[i].at))
  const k = t * t * t * (t * (t * 6 - 15) + 10)
  a.fromArray(s.pos); b.fromArray(e.pos)
  if (e.via) {
    v.fromArray(e.via)
    const u = 1 - k
    out.pos.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(v, 2 * u * k).addScaledVector(b, k * k)
  } else out.pos.lerpVectors(a, b, k)
  if (e.turn) { // a half turn: pan along the horizon instead of through the point between both subjects
    const A = [Math.atan2(s.look[0] - s.pos[0], s.look[2] - s.pos[2]), Math.atan2(s.look[1] - s.pos[1], Math.hypot(s.look[0] - s.pos[0], s.look[2] - s.pos[2]))]
    const B = [Math.atan2(e.look[0] - e.pos[0], e.look[2] - e.pos[2]), Math.atan2(e.look[1] - e.pos[1], Math.hypot(e.look[0] - e.pos[0], e.look[2] - e.pos[2]))]
    let d = B[0] - A[0]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI
    const q = smooth(0, 0.8, t), yaw = A[0] + d * q, pitch = mix(A[1], B[1], q * q)
    out.look.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(30).add(out.pos)
  } else {
    // the eye arrives a little before the body, like a pilot turning into the next target
    out.look.lerpVectors(a.fromArray(s.look), b.fromArray(e.look), smooth(0, 0.86, t))
  }
  out.fov = mix(s.fov, e.fov, k)
  out.sx = mix(s.shift[0], e.shift[0], k)
  out.sy = mix(s.shift[1], e.shift[1], k)
  return out
}
