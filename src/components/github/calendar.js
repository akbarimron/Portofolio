import { drawAthlete, shadow } from '../gym/draw'
import { blend, moves } from '../gym/moves'
import { block, camera, faceText, paint } from '../../lib/solid'

// The contribution calendar as a street. One cell = one metre: weeks run along z, weekdays along -x
// (Sunday far, Saturday near), height = contributions that day. The runner covers the year on foot.
export const RAMP = ['#74c686', '#43a45c', '#237a40', '#0f4f27']
const EMPTY = ['#ebe6dd', '#dcd5c8', '#d2cabb']
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const TONES = [EMPTY, ...RAMP.map((c) => [c, shade(c, 0.84), shade(c, 0.7)])]
export const LANE = -7.75, METRE = 0.115

const clamp = (v) => Math.min(1, Math.max(0, v))
const soft = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t
const part = (p, a, b) => soft(clamp((p - a) / (b - a)))

export function build(data) {
  const first = new Date(`${data.start}T00:00:00Z`), max = Math.max(...data.days)
  const cells = data.days.map((n, i) => {
    const date = new Date(first.getTime() + i * 864e5)
    // GitHub's own steps: quarters of the busiest day
    return { i, n, d: i % 7, w: Math.floor(i / 7), date, level: n ? Math.min(4, Math.ceil((n / max) * 4 - 1e-9)) : 0 }
  })
  const peak = cells.reduce((a, c) => (c.n > a.n ? c : a))
  const sum = []
  cells.reduce((s, c, i) => (sum[i] = s + c.n), 0)
  const months = [] // a name is only painted where the next one leaves room for it
  for (const c of cells) {
    const m = c.date.getUTCMonth(), last = months.at(-1)
    if (!last || last.m !== m) months.push({ m, y: c.date.getUTCFullYear(), w: c.w + (c.d ? 1 : 0), n: c.n })
    else last.n += c.n
  }
  return { cells, peak, sum, months: months.filter((m, i) => m.w < 52 && (months[i + 1]?.w ?? 99) - m.w > 2), all: months, weeks: cells.at(-1).w + 1, total: data.total }
}

const STAND = { hip: [0, 0.89, 0], chest: [0, 1.38, 0.01], hand: [0.27, 0.86, 0.06], foot: [0.1, 0.05, 0], elbow: [0.6, -0.2, -1], knee: [0.1, 0, 1], look: 0.1 }
const CHEER = { ...STAND, hand: [0.42, 2.0, 0.08], elbow: [1, 0.1, 0.1], look: 0.35 }

// Where everything is at progress p. Four parts: the flat calendar, the camera coming down to the
// street, the run through the year, and the look back over it.
export function scene(p, cal, tall) {
  const W = cal.weeks - 1
  const down = part(p, 0.1, 0.27), run = clamp((p - 0.25) / 0.57), up = part(p, 0.82, 0.97)
  const z = -2.2 + run * (W + 3.4)
  const flat = tall ? { yaw: -90, pitch: 86, z: W - 12.5, x: -3, y: 0, span: 27 } : { yaw: -90, pitch: 86, z: W / 2, x: -3, y: 0, span: 59 }
  const swing = soft(run)
  const street = { yaw: lerp(-112, -56, swing), pitch: lerp(17, 14, swing), z: z + lerp(1.6, -1.2, swing), x: -5.9, y: 1.5, span: tall ? 7.8 : 18 }
  const back = tall ? { yaw: -20, pitch: 25, z: W - 4, x: -4.4, y: 1.4, span: 11.5 } : { yaw: -44, pitch: 17, z: W - 7, x: -5.2, y: 1.6, span: 31 }
  const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], t)]))
  const v = up > 0 ? mix(street, back, up) : mix(flat, street, down)
  return { v, z, run, down, up, front: up > 0 ? 99 : lerp(-9, z + 1.6, down > 0 ? 1 : 0), grow: down }
}

// `stride` = metres the runner covers per cycle; longer in the opening film, where the year goes by faster.
export function draw(ctx, w, h, p, cal, { hover = -1, speed = 0, months, tall, quiet = false, stride = 2.35 }) {
  const s = scene(p, cal, tall), { v } = s
  const dist = 34, zoom = (w / v.span) * dist / Math.min(w, h)
  // far away with a long lens while flat, closer with a wide one on the street
  const near = lerp(1, 0.42, Math.max(s.down * (1 - s.up), s.up * 0.8)), d = dist * near
  const shiftY = tall ? lerp(0.12, lerp(0.13, 0.17, s.up), s.down) : lerp(0.17, lerp(0.17, 0.12, s.up), s.down)
  const cam = camera({ w, h, yaw: (v.yaw * Math.PI) / 180, pitch: (v.pitch * Math.PI) / 180, dist: d, target: [v.x, v.y, v.z], zoom: zoom * near, shift: [tall ? 0 : lerp(0, 0.05, s.down * (1 - s.up)), shiftY] })
  ctx.clearRect(0, 0, w, h)

  // month names painted on the road
  if (months && s.down > 0.02) for (const m of cal.months) {
    const t = 1 - clamp((Math.abs(m.w + 1.5 - v.z) - (s.up ? 26 : 10)) / 6)
    const at = [LANE - 1.15, 0, m.w - 0.45], o = cam(at)
    if (t > 0 && o.k > 4 && o.x > -w && o.x < w * 1.5 && o.y < h * 1.6) faceText(ctx, cam, months[m.m], at, [0, 0, 1], [-1, 0, 0], 1.5, `rgb(27 22 17 / ${(0.86 * t * s.down).toFixed(3)})`)
  }

  const parts = [], tops = []
  for (const c of cal.cells) {
    const x = -c.d, ripe = soft(clamp((s.front - c.w + 1.4) / 2.2)) * s.grow
    const hh = 0.1 * s.grow + c.n * METRE * (ripe + Math.sin(ripe * Math.PI) * 0.14)
    const q = 0.44, mid = cam([x, 0, c.w])
    if (mid.z > d - 1.4 || mid.x < -w * 0.4 || mid.x > w * 1.4) continue
    parts.push({ z: mid.z, fn: () => block(ctx, cam, [x, 0, c.w], [q, hh, q], TONES[c.level], c.i === hover && '#1b1611') })
    const top = cam([x, hh, c.w]); tops.push([c.i, top.x, top.y, top.k])
  }

  // the runner: stride follows the distance covered, and he stands when the page rests
  const u = (s.z / stride) % 1, going = clamp(speed)
  const strideU = u < 0 ? u + 1 : u
  let pose = blend(STAND, moves.run.pose(strideU), going)
  if (s.run >= 1) pose = blend(pose, CHEER, part(p, 0.82, 0.88))
  const here = (q) => cam([q[0] + LANE, q[1], q[2] + s.z])
  if (s.down > 0.05 && !quiet) {
    const seen = clamp((s.down - 0.05) / 0.3)
    parts.push({ z: here([0, 0, 0]).z, fn: () => {
      ctx.globalAlpha = seen
      shadow(ctx, here, pose, { alpha: 0.14, sun: [-0.35, -0.3] })
      paint(drawAthlete(ctx, pose, here))
      ctx.globalAlpha = 1
    } })
  }
  paint(parts)
  const pk = cal.peak, reach = soft(clamp((s.front - pk.w + 1) / 2)) * s.grow
  return { s, tops, runner: here([0, 1.2, 0]), peak: { ...cam([-pk.d, pk.n * METRE * reach + 0.1, pk.w]), on: reach > 0.9 && (s.up > 0.6 || Math.abs(s.z - pk.w) < 7) } }
}
