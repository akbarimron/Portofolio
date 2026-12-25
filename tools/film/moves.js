// Chapters 9 and 10: one skill of the training plan per beat while the camera keeps circling the athlete,
// its name painted on a round wall behind him. Then he sits down on the bar and the address drops out of it.
import { camera, paint } from '../../src/lib/solid'
import { drawAthlete, mat, rigParts, shadow } from '../../src/components/gym/draw'
import { BAR_Y, blend, moves as plan } from '../../src/components/gym/moves'
import { C, H, W, at, back, box, clamp, fit, lerp, out, ring, slots, type } from './kit'
import { figure, fist, onWall, rail } from './rep'

const RAD = Math.PI / 180, WALL = 5.5
const INK_BAR = [C.ink, '#3d332a', C.deep], PAPER_BAR = [C.paper, C.white, C.mist], EMBER_BAR = [C.ember, C.emberLight, C.emberDark]
const LOOK = {
  cream: { ground: C.canvas, word: C.ink, mat: C.mist, bar: EMBER_BAR, steel: C.ink },
  ember: { ground: C.ember, word: C.paper, mat: '#b53305', bar: INK_BAR, steel: C.ink, kit: { shirt: C.ink, shirtDark: C.deep, short: C.paper, shortDark: C.mist } },
  ink: { ground: C.ink, word: C.paper, mat: '#30271f', bar: EMBER_BAR, steel: C.mist, kit: { short: '#f3ede3', shortDark: '#d5c8b4', hair: '#5b4636', steel: '#8a7a68' } },
}
// view = where the camera stands (degrees), k = pixels per metre, y = height it looks at,
// wide and base = width and baseline of the word on the screen, u = how the repetition runs in the beat
const SET = [
  { t: 38, id: 'muscleup', word: 'Muscle-up', look: 'ember', view: 26, k: 345, y: 1.84, wide: 1740, base: 985, u: (q) => 0.02 + 0.74 * at(q, 0.03, 0.8) },
  { t: 38.5, id: 'frontlever', word: 'Tuck front lever', look: 'cream', view: 70, k: 560, y: 1.62, wide: 1760, base: 930, u: (q) => q * 0.2 },
  { t: 39, id: 'lsit', word: 'L-sit', look: 'ink', view: 116, k: 560, y: 1, wide: 1560, base: 690, u: (q) => q * 0.2 },
  { t: 39.5, id: 'dips', word: 'Dips', look: 'ember', view: 204, k: 420, y: 1.16, wide: 1620, base: 800, u: (q) => 0.04 + 0.92 * q },
  { t: 40, id: 'toes', word: 'Toes to bar', look: 'cream', view: 250, k: 385, y: 1.7, wide: 1730, base: 985, u: (q) => 0.04 + 0.45 * at(q, 0, 0.62) },
  { t: 40.5, id: 'pike', word: 'Pike push-up', look: 'ink', view: 286, k: 600, y: 0.8, wide: 1740, base: 330, u: (q) => 0.05 + 0.85 * q },
  { t: 41, id: 'row', word: 'Australian pull-up', look: 'ember', view: 306, k: 540, y: 0.98, wide: 1780, base: 280, u: (q) => 0.04 + 0.44 * at(q, 0, 0.7) },
]
const SIT = 41.5
// final picture: he sits on the bar above the address
const END = { view: 344, k: 430 }
const BAR_AT = 610, ADDRESS = ['hiba', 'reit', '.my', '.id'], CHORD = [42.25, 42.75, 43.375, 43.75], STOP = 44

const lift = (p, d) => ({ ...p, ...Object.fromEntries(['hip', 'chest', 'hand', 'handL', 'foot', 'footL'].filter((k) => p[k]).map((k) => [k, [p[k][0], p[k][1] + d, p[k][2]]])) })
const both = (p) => ({ ...p, handL: p.handL ?? [-p.hand[0], p.hand[1], p.hand[2]], footL: p.footL ?? [-p.foot[0], p.foot[1], p.foot[2]] })

// the angle on the round wall that lands `half` pixels beside the middle of the picture
function reach(cam, yaw, y, half) {
  let a = 0, b = 1.2
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (cam([-WALL * Math.sin(yaw - m), y, -WALL * Math.cos(yaw - m)]).x - W / 2 < half) a = m; else b = m }
  return a
}
// a word on the round wall: every letter lies on its own piece of the curve
function mural(ctx, cam, s, { yaw, wide, y, color, weight }) {
  const list = slots(ctx, s, 100, 900, -0.045), total = list.at(-1).x + list.at(-1).w, em = (wide / total) * 100
  for (const l of list) {
    if (l.ch === ' ') continue
    const a = (((l.x + l.w / 2) / total - 0.5) * wide) / WALL, th = yaw - a, P = [-WALL * Math.sin(th), y, -WALL * Math.cos(th)]
    const p = cam(P); if (cam.dist - p.z < 0.6) continue
    const e = 0.2, r = cam([P[0] + Math.cos(th) * e, y, P[2] - Math.sin(th) * e]), d = cam([P[0], y - e, P[2]]), q = em / 100 / e
    ctx.save(); ctx.transform((r.x - p.x) * q, (r.y - p.y) * q, (d.x - p.x) * q, (d.y - p.y) * q, p.x, p.y)
    type(ctx, l.ch, 0, 0, { size: 100, weight, track: 0, align: 'center', color }); ctx.restore()
  }
}

const DRIFT = 13 // degrees per second the camera keeps turning between two whips
const whip = (v) => (v < 0.5 ? 16 * v ** 5 : 1 - 16 * (1 - v) ** 5)
// the camera of a beat, and how much of the way from the last one is done
const step = (t, t0) => whip(clamp((t - t0 + 0.13) / 0.34))
function lens(t) {
  let { view, k, y } = SET[0]
  view -= 34 * (1 - at(t, 38, 38.3, (v) => out(v, 3)))
  for (const s of SET.slice(1)) { const e = step(t, s.t); view = lerp(view, s.view, e); k = lerp(k, s.k, e); y = lerp(y, s.y, e) }
  const i = SET.findLastIndex((s) => t >= s.t)
  return { view: view + (t - SET[i].t - 0.3) * DRIFT, k: k * (1 + (t - SET[i].t) * 0.09), y }
}
const make = ({ view, k, y, x = 0, pitch = 0.05, dist = 6.2 }) => camera({ w: W, h: H, yaw: view * RAD, pitch, dist, target: [x, y, 0], zoom: (k * dist) / H })

function poseOf(t) {
  const i = SET.findLastIndex((s) => t >= s.t), s = SET[i], next = SET[i + 1], q = clamp((t - s.t) / 0.5)
  let p = plan[s.id].pose(clamp(s.u(q), 0, 1))
  if (i && t < s.t + 0.16) { const o = SET[i - 1]; p = blend(plan[o.id].pose(clamp(o.u(1), 0, 1)), p, 0.45 + 0.55 * clamp((t - s.t) / 0.16)) }
  if (next && t > next.t - 0.08) p = blend(p, plan[next.id].pose(clamp(next.u(0), 0, 1)), 0.45 * clamp((t - next.t + 0.08) / 0.08))
  return p
}

function skills(ctx, t) {
  const i = SET.findLastIndex((s) => t >= s.t), s = SET[i], L = LOOK[s.look], l = lens(t), cam = make(l), pose = poseOf(t), rig = plan[s.id].rig
  box(ctx, 0, 0, W, H, L.ground)
  // the word stands where the camera looks when it rests: find its height and size on the wall once
  const rest = make(s), yaw = s.view * RAD, foot = [-WALL * Math.sin(yaw), 0, -WALL * Math.cos(yaw)]
  const y0 = rest(foot).y, y1 = rest([foot[0], 1, foot[2]]).y, y = (s.base - y0) / (y1 - y0), wide = 2 * WALL * reach(rest, yaw, y, s.wide / 2)
  mural(ctx, cam, s.word, { yaw, wide, y, color: L.word, weight: lerp(420, 900, at(t, s.t - 0.05, s.t + 0.2, (v) => out(v, 3))) })
  const low = rig.kind !== 'bar' || rig.low
  if (low) { mat(ctx, cam, { x: 1.7, z: 1.9, color: L.mat }); shadow(ctx, cam, pose, { alpha: 0.28 }) }
  const parts = drawAthlete(ctx, pose, cam, L.kit)
  if (rig.kind === 'bar') {
    parts.push({ z: cam([0, rig.y, 0]).z, fn: () => rail(ctx, cam, { y: rig.y, tones: L.bar }) })
    paint(parts); for (const h of [pose.hand, [-pose.hand[0], pose.hand[1], pose.hand[2]]]) if (Math.abs(h[1] - rig.y) < 0.05 && Math.cos((l.view * RAD)) > 0) fist(ctx, cam, h[0], h[1])
  } else paint([...parts, ...rigParts(ctx, rig, cam, { tones: { bar: L.bar[0], steel: L.steel } })])
}

// ------------------------------------------------------------------ the end
const sit = (t, look) => {
  const a = Math.sin(t * 3.6) * 0.12, b = Math.sin(t * 3.6 + 2.2) * 0.12
  return { hip: [0, 0.12, 0], chest: [0, 0.61, 0.03], hand: [0.3, 0.04, -0.03], handL: [-0.3, 0.04, -0.03], elbow: [0.6, -0.1, -0.8], foot: [0.11, -0.3, 0.42 + a], footL: [-0.11, -0.3, 0.42 + b], knee: [0.12, 0.5, 1], look }
}
let lay = null
const layout = (ctx) => (lay ??= (() => { const s = ADDRESS.join(''), size = fit(ctx, s, 1740, 900, -0.045); return { size, list: slots(ctx, s, size, 900, -0.045) } })())

function end(ctx, T) {
  const t = Math.min(T, STOP) // the music stops dead, so does the picture
  const { size, list } = layout(ctx), my = list[9], seat = 90 + my.x + my.w / 2 // he sits above "my"
  box(ctx, 0, 0, W, H, C.canvas)
  const e = at(t, SIT - 0.1, 42.02, (v) => (v < 0.5 ? 8 * v ** 4 : 1 - 8 * (1 - v) ** 4)), from = SET.at(-1)
  const hits = CHORD.map((c) => ring(t - c, 2.8, 5)), bend = -0.05 * ring(t - 42, 2.6, 4) - 0.022 * (hits[0] + hits[1] + hits[2] + hits[3])
  const k = lerp(from.k, END.k, e), view = lerp(from.view + 8, END.view, e)
  // the bar ends level at BAR_AT and he ends above his letters
  const dist = lerp(6.2, 8, e), y = lerp(from.y + 0.9, BAR_Y - (540 - BAR_AT) / END.k, e)
  const cam0 = make({ view, k, y, pitch: 0.05 * (1 - e), dist }), off = lerp(0, seat - W / 2, e)
  const cam = Object.assign((p) => { const q = cam0(p); return { ...q, x: q.x + off } }, { dist: cam0.dist, eye: cam0.eye })

  // from the last pull he swings up and sits down
  const up = plan.muscleup.pose(lerp(0.12, 0.76, at(t, SIT - 0.08, 41.84))), row = plan.row.pose(0.48)
  const wave = at(t, 43.72, 43.92, (v) => back(v, 1.1)), nod = -0.55 * at(t, 42.1, 42.3) * (1 - at(t, 43.5, 43.75))
  let s = lift(sit(t, 0.12 + nod + wave * 0.35), BAR_Y + bend)
  if (wave > 0) s = { ...s, hand: [lerp(0.3, 0.52, wave), BAR_Y + bend + lerp(0.04, 1.12, wave) , lerp(-0.03, 0.16, wave)], elbow: [lerp(0.6, 1, wave), lerp(-0.1, -0.7, wave), lerp(-0.8, 0.1, wave)] }
  const pose = t < SIT ? row : t < 41.6 ? blend(row, up, (t - SIT) / 0.1) : blend(both(up), s, at(t, 41.8, 42.02, (v) => v))
  onWall(ctx, cam, pose, bend, { z: -0.8 })

  // the address drops out of the bar, one piece on every chord
  const bar = cam([0, BAR_Y, 0]).y, cap = size * 0.74, base = bar + 30 + cap
  ctx.save(); ctx.beginPath(); ctx.rect(-200, bar, W + 400, H); ctx.clip()
  let n = 0
  ADDRESS.forEach((part, i) => {
    for (const ch of part) {
      const l = list[n++], v = clamp((t - CHORD[i] + 0.05) / 0.24), p = back(v, 1.3)
      if (v > 0) type(ctx, ch, 90 + l.x + l.w / 2, base - (1 - p) * (cap + 90), { size, weight: lerp(300, 900, at(t, CHORD[i] - 0.05, CHORD[i] + 0.2, (q) => out(q, 2))), track: 0, align: 'center', color: i > 1 ? C.ember : C.ink })
    }
  })
  ctx.restore()
  figure(ctx, cam, pose, { bend, hands: t < 41.9 })
}

export const moves = (ctx, t) => (t < SIT ? skills : end)(ctx, t)
