// The camera of the sea chapter, 7.5 to 16 seconds of film. Shared by sea.jsx, which renders the 3D,
// and by film.js, which puts the character, the bar and the words on top of it.
import { H, W, at, clamp, into, lerp, out, path, ring, soft } from './kit'

export const FROM = 7.5, SEA = 9.45, VILLAGE = 11.5, REEF = 13, STICK = 14.5, TO = 16
const KEEL = -1.95, LONG = 18.5 // lowest point of the hull and its length, in metres

// where the ship rests before the camera goes in: fingertip in pixels and length of the ship
export const FINGER = { x: 1330, y: 452, len: 510 }
const dir = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l) }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k)
const hero = (() => { // the same sum as in the site's hero: the keel lands exactly on the finger
  const f = dir([-20, 5.6, 25]), right = dir(cross([0, 1, 0], f)), up = cross(f, right)
  const half = Math.tan((17.5 * Math.PI) / 180), d = (LONG * H) / (2 * half * FINGER.len)
  const x = (FINGER.x / W) * 2 - 1, y = 1 - (FINGER.y / H) * 2
  const look = add(add([0, KEEL, 0], right, (-x * half * d * W) / H), up, -y * half * d)
  return [...add(look, f, d), ...look, 35]
})()

// [seconds, position, target, lens]
const SHIP = [
  [SEA, ...hero], [10.12, -17.5, 1.3, 20.5, 1.5, 4.4, -1, 41], [10.5, -23, 4, 24, 3, 4.2, -3, 40], [11.1, -36, 13.5, 32, 8, 3, -9, 38.5], [VILLAGE, -41, 16.5, 34, 9, 2.6, -10, 38],
]
const LAND = [[VILLAGE, 30, 3, -20, 88, 9, -86, 47], [12.2, 47, 5.5, -40, 90, 7.5, -87, 44], [12.75, 60, 8.2, -55, 93, 7, -88, 42], [REEF, 63, 8.6, -58, 93, 6.6, -88, 42]]
const CORAL = [[REEF, -9.5, -3.4, 35.5, 1, -7.8, 52, 52], [13.5, -7, -6.4, 38.6, 1, -8.4, 52, 49], [STICK, 7, -7.6, 41.5, 0, -8.5, 52, 45]]

export function view(T) {
  const v = path(T < VILLAGE ? SHIP : T < REEF ? LAND : CORAL, T), pos = v.slice(0, 3), look = v.slice(3, 6)
  // whips: the head turns away at the end of one shot and arrives in the next
  const leave = T < VILLAGE ? at(T, 11.36, VILLAGE, into) : 0, come = T >= VILLAGE && T < REEF ? 1 - at(T, VILLAGE, 11.72, (t) => out(t, 3)) : 0
  if (leave || come) { const f = add(look, pos, -1), side = dir(cross(f, [0, 1, 0])), l = Math.hypot(...f); look.splice(0, 3, ...add(look, side, l * (leave * 0.75 - come * 0.75))) }
  // the plunge: over the edge and through the surface
  const dive = T < REEF ? at(T, 12.74, REEF, into) : 0
  if (dive) { pos[1] -= dive * 10.2; look[1] -= dive * 34 }
  return { pos, look, fov: v[6], roll: T < VILLAGE ? 0.05 * at(T, 9.7, 10.1) * (1 - at(T, 10.2, 11)) : T < REEF ? -0.05 * at(T, 11.7, 12.7) : 0.07 * (1 - at(T, REEF, 13.7, (t) => out(t, 3))) }
}
// part of the voyage that is switched on: ship at sea, village, reef with its colours coming back
export const stage = (T) => (T < VILLAGE ? 0.18 : T < REEF ? 0.3 : lerp(0.62, 0.745, at(T, 13.35, 14.2)))

export function project(p, T) {
  const { pos, look, fov } = view(T), f = dir(add(look, pos, -1)), r = dir(cross(f, [0, 1, 0])), u = cross(r, f), d = add(p, pos, -1)
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = dot(d, f), k = H / (2 * Math.tan((fov * Math.PI) / 360) * z)
  return { x: W / 2 + dot(d, r) * k, y: H / 2 - dot(d, u) * k, k }
}
export const finger = (T) => project([0, KEEL, 0], T)

// height of the bar on the screen while it lets the sea in
export const surface = (T) => lerp(846, -70, at(T, 9.5, 10.04, (t) => t * t * (2.2 - 1.2 * t)))

// The ship drops on the fingertip, spins there and comes to rest before the water arrives.
export function float(T) {
  const fall = at(T, 7.62, 8, into), hop = T > 8 && T < 8.24 ? Math.sin(((T - 8) / 0.24) * Math.PI) * 0.5 : 0
  const spin = (1 - at(T, 7.8, 9.35, (t) => out(t, 3))) * Math.PI * 2.5, wob = T > 8 ? ring(T - 8, 1.7, 2.1) * 0.13 : 0, sea = at(T, 9.6, 10.6)
  return { y: (1 - fall) * 17 + hop + sea * Math.sin(T * 1.7) * 0.2, rx: wob * 0.5 + sea * Math.sin(T * 1.3) * 0.03, ry: -spin, rz: wob + sea * Math.sin(T * 1.15 + 1) * 0.05 }
}

// ARAGONICA rises out of the water behind the ship, one letter after the other
export function word(T) {
  if (T < SEA || T > VILLAGE) return null
  return { pos: [27, -1.1, -27], yaw: -0.8, size: 16.2, rise: (i) => -0.92 + 0.92 * out(clamp((T - 9.98 - i * 0.035) / 0.42), 3) + ring(T - 10.24 - i * 0.035, 1.6, 4.5) * 0.05 * (T > 10.24 + i * 0.035 ? 1 : 0) }
}

// The controller: turns in, opens on the beat, closes again and leaves.
export function stick(T) {
  const come = at(T, 14.42, 14.95, (t) => out(t, 3)), open = at(T, 15, 15.3, (t) => out(t, 4)) * (1 - at(T, 15.62, 15.86, soft)), turn = (T - 14.5) / 1.5
  return { open, x: Math.sin(T * 9) * 0.7 * at(T, 14.8, 15), y: Math.cos(T * 7) * 0.6 * at(T, 14.8, 15), pos: [0, 2.6 - (1 - come) * 16 - open * 0.92, 0], rot: [-0.95 + come * 0.42 + open * 0.02, -1.5 + come * 0.86 + turn * 0.62 + open * 0.5, 0.08 - turn * 0.12], scale: 1.8 - open * 0.52 }
}
