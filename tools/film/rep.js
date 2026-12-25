// Chapter 1: one slow muscle-up. The bar never leaves its place, the world behind it changes on every
// drum hit. Uses the athlete of the Kalistenik page (src/components/gym).
import { camera, paint } from '../../src/lib/solid'
import { drawAthlete, skeleton } from '../../src/components/gym/draw'
import { BAR_Y, moves } from '../../src/components/gym/moves'
import { C, H, W, at, box, clamp, out, path, ring } from './kit'

const SKIN = '#c98a5e', SKIN_DARK = '#a96d45'
const bendAt = (x, bend) => bend * Math.exp(-((x / 1.3) ** 2))

// The bar as a solid round rod that runs through the whole picture, clipped at the lens.
export function rail(ctx, cam, { y = BAR_Y, bend = 0, from = -16, to = 16, r = 0.03, tones = [C.ember, C.emberLight, C.emberDark] } = {}) {
  const pts = []
  for (let x = from; x <= to + 1e-6; x += Math.abs(x) < 3 ? 0.05 : 0.25) {
    const p = cam([x, y + bendAt(x, bend), 0])
    if (cam.dist - p.z > 0.32) pts.push(p)
  }
  if (pts.length < 2) return
  const strip = (a, b, color) => {
    const top = [], low = []
    pts.forEach((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], d = Math.hypot(q.x - o.x, q.y - o.y) || 1
      let nx = -(q.y - o.y) / d, ny = (q.x - o.x) / d; if (ny < 0) { nx = -nx; ny = -ny }
      top.push([p.x + nx * a * r * p.k, p.y + ny * a * r * p.k]); low.push([p.x + nx * b * r * p.k, p.y + ny * b * r * p.k])
    })
    ctx.fillStyle = color; ctx.beginPath(); for (const p of [...top, ...low.reverse()]) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fill()
  }
  strip(-1, 1, tones[0]); strip(-0.72, -0.36, tones[1]); strip(0.5, 1, tones[2])
}

// Four fingers over the front of the bar and the knuckles above it.
export function fist(ctx, cam, x, y) {
  const seg = (a, b, r, color) => { const p = cam(a), q = cam(b); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineWidth = r * (p.k + q.k); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke() }
  for (let j = 0; j < 4; j++) { const u = x + (j - 1.5) * 0.0215; seg([u, y + 0.036, 0.004], [u, y - 0.014, 0.037], 0.0128, SKIN_DARK) }
  for (let j = 0; j < 4; j++) { const u = x + (j - 1.5) * 0.0215; seg([u, y + 0.037, 0.006], [u, y - 0.011, 0.038], 0.0104, SKIN) }
}

const drop = (p, d) => ({ ...p, ...Object.fromEntries(['hip', 'chest', 'hand', 'foot'].map((k) => [k, [p[k][0], p[k][1] - d, p[k][2]]])) })
// how far the movement has come: slow on the way up, held while the worlds flash by
const REP = [[1, 0], [2.05, 0.02], [3.1, 0.3], [3.75, 0.45], [4.3, 0.545], [4.75, 0.575], [5.3, 0.675], [5.8, 0.76], [6, 0.76]]

export function poseAt(t) {
  const [u] = path(REP, t)
  let p = moves.muscleup.pose(clamp(u, 0, 0.8))
  if (t < 1) p = drop(p, (1 - out(clamp((t - 0.66) / 0.34), 2)) * 1.1)
  const swing = t > 1 && t < 3 ? ring(t - 1, 0.75, 1.5) * 0.13 * (1 - at(t, 1.9, 2.8)) : 0
  if (swing) p = { ...p, hip: [p.hip[0], p.hip[1], p.hip[2] + swing], foot: [p.foot[0], p.foot[1] + Math.abs(swing) * 0.1, p.foot[2] + swing * 2.6], chest: [p.chest[0], p.chest[1], p.chest[2] + swing * 0.35] }
  return p
}
const sag = (t) => -0.045 * ring(t - 1, 2.6, 4.2) - 0.012 * at(t, 1, 1.4) - 0.02 * at(t, 2.2, 3) * (1 - at(t, 3.7, 4.3))

// [time, yaw, pitch (degrees), size in px per metre (log), distance, target x, target y]
const L = Math.log
const CAM = [
  [0, 64, 3, L(3400), 1.25, 2.1, BAR_Y - 0.01], [0.9, 58, 5, L(1500), 1.9, 0.62, BAR_Y - 0.05], [1.55, 52, 6, L(760), 3.4, 0.1, BAR_Y - 0.42], [2.3, 44, 6, L(510), 5.2, 0, BAR_Y - 0.78],
  [3.1, 36, 5, L(530), 5.6, 0, BAR_Y - 0.5], [3.75, 28, 4, L(560), 5.8, 0, BAR_Y - 0.14], [4.75, 14, 2, L(560), 6, 0, BAR_Y - 0.02], [5.55, 3, 0.4, L(490), 6.2, 0, BAR_Y], [6, 0, 0, L(480), 6.2, 0, BAR_Y],
]
export function camAt(t) {
  const [yaw, pitch, lk, dist, x, y] = path(CAM, t), rad = Math.PI / 180
  return camera({ w: W, h: H, yaw: yaw * rad, pitch: pitch * rad, dist, target: [x, y, 0], zoom: (Math.exp(lk) * dist) / H })
}

// The low sun of the studio throws the athlete and his bar on the wall behind them. One path, so that
// overlapping limbs do not get darker.
export function onWall(ctx, cam, pose, bend, { z = -0.95, color = '#eee6d9' } = {}) {
  const s = skeleton(pose), path = new Path2D()
  const hit = (p) => cam([p[0] - (p[2] - z) * 0.62, p[1] - (p[2] - z) * 0.3, z])
  const add = (a, b, r) => {
    const A = hit(a), B = hit(b), ra = r * A.k, rb = r * B.k, t = Math.atan2(B.y - A.y, B.x - A.x) + Math.PI / 2
    path.moveTo(A.x + Math.cos(t) * ra, A.y + Math.sin(t) * ra); path.arc(A.x, A.y, ra, t, t + Math.PI); path.arc(B.x, B.y, rb, t + Math.PI, t + Math.PI * 2); path.closePath()
  }
  for (const q of [s.R, s.L]) { add(q.sh, q.elbow, 0.062); add(q.elbow, q.hand, 0.045); add(q.hp, q.knee, 0.092); add(q.knee, q.foot, 0.052); add(q.foot, q.toe, 0.046) }
  add(s.hip, s.chest, 0.165); add(s.R.sh, s.L.sh, 0.08); add(s.neck, s.head, 0.105)
  for (let x = -7; x < 7; x += 0.5) { const a = [x, BAR_Y + bendAt(x, bend), 0], b = [x + 0.5, BAR_Y + bendAt(x + 0.5, bend), 0]; if (cam.dist - hit(a).z > 0.4 && cam.dist - hit(b).z > 0.4) add(a, b, 0.03) }
  ctx.fillStyle = color; ctx.fill(path, 'nonzero')
}

// chalk that jumps off the hands when they catch the bar: flakes, not dots
const FLAKES = Array.from({ length: 84 }, (_, i) => { const r = (n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v) }; return { s: i % 2 ? 1 : -1, a: r(1) * 6.28, v: 0.5 + r(2) * 1.7, z: (r(3) - 0.35) * 1.3, r: 0.006 + r(4) ** 2 * 0.024, w: (r(5) - 0.5) * 16, d: r(6) * 0.35 } })
function chalk(ctx, cam, t, color) {
  if (t <= 0 || t > 1.5) return
  ctx.fillStyle = color
  for (const f of FLAKES) {
    const e = (1 - Math.exp(-t * 4.2)) / 4.2, x = f.s * 0.28 + Math.cos(f.a) * f.v * e, y = BAR_Y + Math.sin(f.a) * f.v * e * 0.9 + 0.02 - t * t * (0.24 + f.d), z = f.z * e
    const p = cam([x, y, z]), k = f.r * p.k * clamp((1.5 - t) / 0.9), q = f.w * t + f.a
    if (cam.dist - p.z < 0.3) continue
    ctx.beginPath(); for (const [m, g] of [[0, 1], [1.9, 0.8], [3.3, 1.1], [4.7, 0.7]]) ctx.lineTo(p.x + Math.cos(q + m) * k * g, p.y + Math.sin(q + m) * k * g * 0.8); ctx.closePath(); ctx.fill()
  }
}

export function figure(ctx, cam, pose, { bend = 0, hands = true, tones, look, y = BAR_Y } = {}) {
  paint([{ z: cam([0, y, 0]).z, fn: () => rail(ctx, cam, { y, bend, tones }) }, ...drawAthlete(ctx, pose, cam, look)])
  if (hands) for (const s of [-1, 1]) { const h = s > 0 ? pose.hand : pose.handL ?? [-pose.hand[0], pose.hand[1], pose.hand[2]]; if (Math.abs(h[1] - y) < 0.06) fist(ctx, cam, h[0], h[1] + bendAt(h[0], bend)) }
}

// ------------------------------------------------------------------ the worlds
// [from, to, name]: the cuts sit on the hits of the drum fill
export const WORLDS = [[0, 3.75, 'gym'], [3.75, 4.25, 'sea'], [4.25, 4.75, 'close'], [4.75, 5, 'board'], [5, 5.25, 'film'], [5.25, 5.5, 'paper'], [5.5, 5.75, 'street'], [5.75, 6, 'ink']]
export const worldAt = (t) => WORLDS.find((w) => t < w[1]) ?? WORLDS.at(-1)

const LIGHT_KIT = { shirt: '#fffaf3', shirtDark: '#dccfbb' }
const NIGHT_KIT = { short: '#f3ede3', shortDark: '#d5c8b4', hair: '#5b4636', steel: '#8a7a68' }
const INK_BAR = [C.ink, '#3d332a', C.deep]

export function rep(ctx, t, worlds, bag) {
  const [a, , name] = worldAt(t), u = t - a, still = Math.min(t, 5.88) // everything holds its breath before the drop
  const cam = camAt(still), pose = poseAt(still), bend = sag(still)
  if (name === 'gym') {
    box(ctx, 0, 0, W, H, C.canvas); onWall(ctx, cam, pose, bend); figure(ctx, cam, pose, { bend }); chalk(ctx, cam, t - 1, '#cfc2ae')
  } else if (name === 'close') {
    box(ctx, 0, 0, W, H, C.ember); onWall(ctx, cam, pose, bend, { color: '#bb3405' }); figure(ctx, cam, pose, { bend, tones: INK_BAR, look: LIGHT_KIT })
  } else if (name === 'ink') {
    box(ctx, 0, 0, W, H, C.ink); onWall(ctx, cam, pose, bend, { color: '#0f0b08' }); figure(ctx, cam, pose, { bend, look: NIGHT_KIT })
  } else {
    box(ctx, 0, 0, W, H, C.mist); worlds[name]?.(ctx, u, t, bag)
    figure(ctx, cam, pose, { bend, ...(name === 'paper' ? { tones: INK_BAR } : {}) })
  }
}
