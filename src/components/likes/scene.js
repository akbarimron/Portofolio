import { block, camera, faceText, paint, poly } from '../../lib/solid'
import { PLUG, ROWS, tracks, vias } from './board'

// One scene in three acts, driven by the scroll: the vault as a ball of notes, a flight into its AI
// corner where the agents reach for their tools, and those same links laid down as copper on a board.
const R = 10
const CORE = [-4.55, 0.15, 4.46] // middle of the AI notes; the scene's origin
const INK = [27, 22, 17], EMBER = [210, 60, 7], COPPER = [232, 165, 92]
export const BOARD = '#11694a'
export const ACTS = [0, 0.29, 0.745] // progress at which each text takes over
export const STEPS = [0.345, 0.435, 0.52, 0.595] // ... and each group of the second act
const FIRE = [0.785, 0.028, 0.075] // first sensor, gap between sensors, how long one reading takes

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const soft = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t
const part = (p, a, b) => soft(clamp((p - a) / (b - a)))
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const rgb = (c, a = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${a.toFixed(3)})`

// Camera keys: [progress, yaw, pitch, distance, how far the target still is from the core, zoom, shift to the right]
const TURN = [0.2, 0.9, 2.994, 5.088]
const WIDE = [
  // in the second act the camera stands to the side: agents on the left, what they reach for on the right
  [0, -0.95, 0.24, 36, 1, 1.25, 0.19], [0.22, -0.2, 0.14, 30, 1, 1.25, 0.19], [0.345, 0.05, 0.05, 11, 0, 1.25, 0.16], [0.4, 0.12, 0.05, 11, 0, 1.25, 0.16],
  [0.45, 0.22, 0.08, 12, 0, 1.25, 0.05], [0.49, 0.28, 0.08, 12, 0, 1.25, 0.05], [0.54, 2.31, -0.06, 12, 0, 1.25, 0.05], [0.57, 2.37, -0.06, 12, 0, 1.25, 0.05],
  [0.615, 4.4, 0.08, 12, 0, 1.25, 0.05], [0.645, 4.46, 0.08, 12, 0, 1.25, 0.05], [0.78, 5.9, 1.04, 25, 0, 1.25, 0.19], [0.98, 6.4, 0.92, 25.5, 0, 1.25, 0.19],
]
const TALL = WIDE.map(([p, yaw, pitch, d, off, z]) => (p < 0.7 ? [p, yaw + (p > 0.42 ? 0.66 : 0), pitch, d, off, off ? 1.5 : 1.62, 0] : [p, yaw + Math.PI / 2 + (p < 0.9 ? 0.2 : -0.14), 1.14, 30, off, z + 1.2, 0]))
function view(p, keys) {
  let i = 0
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++
  const a = keys[i], b = keys[i + 1], t = part(p, a[0], b[0])
  return a.map((v, j) => lerp(v, b[j], t))
}

export function build(vault, groups) {
  const n = vault.nodes.length / 5, holes = vias(190)
  const nodes = Array.from({ length: n }, (_, i) => {
    const [x, y, z, deg, g] = vault.nodes.slice(i * 5, i * 5 + 5)
    return { p: [(x / 1000) * R - CORE[0], (y / 1000) * R - CORE[1], (z / 1000) * R - CORE[2]], r: 0.05 + Math.sqrt(deg) * 0.034, g, deg, name: vault.labels[i] }
  })
  // the AI notes land first, then whatever is close to them
  const near = nodes.map((v, i) => [i, v.g === 1 ? 0 : 1 + Math.hypot(...v.p)]).sort((a, b) => a[1] - b[1]).slice(0, holes.length)
  near.forEach(([i], k) => { nodes[i].hole = holes[k]; nodes[i].late = (k / holes.length) * 0.4 })
  const edges = []
  for (let i = 0; i < vault.edges.length; i += 2) {
    const a = vault.edges[i], b = vault.edges[i + 1]
    edges.push([a, b, nodes[a].g === nodes[b].g ? nodes[a].g : -1])
  }
  const words = groups.flatMap((g, gi) => g.items.map((text, i) => {
    const k = i - (g.items.length - 1) / 2, odd = i % 2 ? 1 : -1
    if (!gi) return { text, gi, p: [odd * 0.5, -k * 0.95, odd * -0.5] }
    const a = TURN[gi] + odd * 0.15, r = 4.4 + odd * 0.25
    return { text, gi, p: [Math.sin(a) * r, -k * 0.98, Math.cos(a) * r] }
  }))
  const agents = words.filter((w) => !w.gi), copper = tracks()
  const links = words.filter((w) => w.gi).flatMap((w) => agents.map((a) => ({ a: a.p, b: w.p, gi: w.gi })))
    .map((l, i) => ({ ...l, ...copper[i], late: (i / 60) * 0.45 }))
  const hubs = nodes.map((v, i) => [i, v]).filter(([, v]) => v.name).sort((a, b) => b[1].deg - a[1].deg)
  return { nodes, edges, words, links, hubs }
}

// `bare` = { shift, scale }: the drawing alone, for the blog, placed and zoomed as asked.
export function draw(ctx, w, h, p, S, { tall, focus = 1, bare }) {
  const [, yaw, pitch, dist, away, zoom, right] = view(p, tall ? TALL : WIDE)
  const shift = bare ? bare.shift : [right, tall ? -0.155 : lerp(0.01, -0.035, part(p, 0.66, 0.78))]
  const cam = camera({ w, h, yaw, pitch, dist, zoom: zoom * (bare?.scale ?? 1), target: CORE.map((v) => -v * away), shift })
  const bloom = lerp(0.3, 1, part(p, 0, 0.12)), fly = part(p, 0.24, 0.35), m = clamp((p - 0.645) / 0.125)
  ctx.clearRect(0, 0, w, h)
  ctx.lineJoin = 'round'

  if (m > 0) sheet(ctx, cam, w, h, m)

  // the notes
  const pts = S.nodes.map((v) => {
    let q = away < 1 && bloom === 1 ? v.p : v.p.map((c, i) => (c + CORE[i]) * bloom - CORE[i])
    let land = 0
    if (m > 0 && v.hole) { land = soft(clamp((m - v.late) / 0.55)); q = [lerp(q[0], v.hole[0], land), lerp(q[1], 0.01, land), lerp(q[2], v.hole[1], land)] }
    const c = cam(q)
    c.land = land; c.off = dist - c.z < 0.8
    return c
  })
  const rest = 1 - fly * 0.86, inside = part(p, 0.33, 0.42) // the notes step back once the names are there
  const lines = new Map()
  if (m < 0.5) for (const [a, b, g] of S.edges) {
    const A = pts[a], B = pts[b]
    if (A.off || B.off || (A.x < 0 && B.x < 0) || (A.x > w && B.x > w)) continue
    const depth = clamp((A.z + B.z) / 40 + 0.5, 0, 0.99), key = (g === focus ? 10 : 0) + Math.floor(depth * 3)
    if (!lines.has(key)) lines.set(key, new Path2D())
    const path = lines.get(key)
    path.moveTo(A.x, A.y); path.lineTo(B.x, B.y)
  }
  const fade = (1 - m * 2)
  for (const [key, path] of lines) {
    const on = key >= 10, d = key % 10
    ctx.strokeStyle = on ? rgb(EMBER, [0.22, 0.34, 0.5][d] * (1 - fly * 0.72) * fade) : rgb(INK, [0.07, 0.12, 0.2][d] * rest * fade)
    ctx.lineWidth = on ? 1.3 : 1
    ctx.stroke(path)
  }
  S.nodes.forEach((v, i) => {
    const c = pts[i], on = v.g === focus
    if (c.off || c.x < -40 || c.x > w + 40 || (tall && c.land && v.hole[0] > 8.5)) return
    const depth = clamp(c.z / 22 + 0.55, 0.25, 1), a = v.hole ? lerp(on ? 1 : rest * depth, 1, c.land) : (on ? 1 : rest * depth) * (1 - clamp(m * 3))
    if (a <= 0.01) return
    const size = Math.max(0.9, lerp(v.r * (on ? 1.15 : 0.9), 0.12, c.land) * Math.min(c.k, 90))
    ctx.fillStyle = rgb(mix(on ? EMBER : INK, COPPER, c.land), a * lerp(on ? 1 - inside * 0.74 : 1, 1, c.land))
    ctx.beginPath(); ctx.arc(c.x, c.y, size, 0, 7); ctx.fill()
    if (c.land > 0.9) { ctx.fillStyle = BOARD; ctx.beginPath(); ctx.arc(c.x, c.y, size * 0.45, 0, 7); ctx.fill() }
  })

  const passing = part(p, 0.2, 0.27) * (1 - part(p, 0.32, 0.36))
  if (passing > 0) names(ctx, S, pts, passing, w, tall || bare)
  if (p > 0.32) links(ctx, cam, S, p, m, tall)
  if (p > 0.32 && m < 0.6) words(ctx, cam, S, p, m, tall)
  if (m < 0.12 && !bare) quiet(ctx, w, h, 1 - m / 0.12, tall && lerp(0.54, 0.61, fly))
  if (m > 0.55) parts(ctx, cam, S, p, tall)
}

// nothing is drawn where the text stands
function quiet(ctx, w, h, a, top) {
  const g = top ? ctx.createLinearGradient(0, h * top, 0, h * (top + 0.07)) : ctx.createLinearGradient(w * 0.42, 0, w * 0.34, 0)
  g.addColorStop(0, 'rgb(0 0 0 / 0)'); g.addColorStop(1, `rgb(0 0 0 / ${a})`)
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g
  if (top) ctx.fillRect(0, h * top, w, h); else ctx.fillRect(0, 0, w * 0.42, h)
  ctx.globalCompositeOperation = 'source-over'
}

// names of the busiest AI notes, read while flying past them
function names(ctx, S, pts, alpha, w, tall) {
  const boxes = []
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgb(251 249 245)'
  for (const [i, v] of S.hubs) {
    const c = pts[i], size = clamp(c.k * 0.34, 13, 24), len = v.name.length * size * 0.54, x = c.x + v.r * c.k + 8
    if (c.off || x < (tall ? 8 : w * 0.4) || x + len > w - 12 || boxes.some((b) => Math.abs(b[1] - c.y) < size * 1.3 && x < b[0] + b[2] && b[0] < x + len)) continue
    boxes.push([x, c.y, len])
    ctx.globalAlpha = alpha; ctx.font = `600 ${size.toFixed(1)}px "Outfit Variable", sans-serif`
    ctx.strokeText(v.name, x, c.y); ctx.fillStyle = rgb(INK); ctx.fillText(v.name, x, c.y)
  }
  ctx.globalAlpha = 1
}

const lit = (p, gi) => (gi ? part(p, STEPS[gi] - 0.03, STEPS[gi] + 0.02) : 1) * (gi < 3 ? 1 - part(p, STEPS[gi + 1] - 0.03, STEPS[gi + 1] + 0.02) : 1)

function links(ctx, cam, S, p, m, tall) {
  for (const l of S.links) {
    if (tall && l.kind === 'bus' && l.pts[0][0] > 3) continue // on phones the text stands there
    const grow = part(p, STEPS[l.gi] - 0.035, STEPS[l.gi] + 0.035)
    if (grow <= 0) continue
    const t = soft(clamp((m - l.late) / 0.5)), on = lit(p, l.gi)
    const q = l.pts.map(([x, z], i) => {
      const s = (i / 3) * grow
      return cam([lerp(lerp(l.a[0], l.b[0], s), x, t), lerp(lerp(l.a[1], l.b[1], s), 0.012, t), lerp(lerp(l.a[2], l.b[2], s), z, t)])
    })
    if (q.some((c) => cam.dist - c.z < 0.6)) continue
    ctx.strokeStyle = rgb(mix(mix(INK, EMBER, on), COPPER, t), lerp(lerp(0.12, 0.6, on), 1, t))
    ctx.lineWidth = lerp(lerp(1, 1.6, on), Math.max(1.4, 0.12 * q[1].k), t)
    ctx.beginPath(); q.forEach((c) => ctx.lineTo(c.x, c.y)); ctx.stroke()
  }
}

function words(ctx, cam, S, p, m, tall) {
  const gone = 1 - clamp(m * 7)
  if (gone <= 0) return
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = 'rgb(251 249 245)'
  const list = S.words.map((v) => ({ v, c: cam(v.p) })).sort((a, b) => a.c.z - b.c.z)
  for (const { v, c } of list) {
    const born = part(p, STEPS[v.gi] - 0.03 + (v.gi ? 0.02 : 0), STEPS[v.gi] + 0.03)
    if (born <= 0 || cam.dist - c.z < 1.5) continue
    const on = Math.max(lit(p, v.gi), v.gi ? 0 : 0.35)
    if (tall && !v.gi && on < 0.6) { ctx.globalAlpha = born * gone; ctx.fillStyle = rgb(EMBER); ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, 7); ctx.fill(); continue } // no room for both
    const size = clamp(c.k * lerp(0.26, 0.37, on), 11, tall ? 30 : 58) * lerp(0.7, 1, born)
    ctx.font = `${Math.round(lerp(300, 800, on))} ${size.toFixed(1)}px "Outfit Variable", sans-serif`
    ctx.globalAlpha = born * gone * lerp(clamp(0.5 + c.z / 9, 0.16, 0.6), 1, on)
    ctx.lineWidth = size * 0.3; ctx.strokeText(v.text, c.x, c.y)
    ctx.fillStyle = rgb(v.gi ? INK : EMBER); ctx.fillText(v.text, c.x, c.y)
  }
  ctx.globalAlpha = 1
}

// the board rolls out from under the notes until it fills the screen
function sheet(ctx, cam, w, h, m) {
  const s = soft(clamp(m / 0.62)) * 26
  if (m > 0.62) { ctx.fillStyle = BOARD; ctx.fillRect(0, 0, w, h); return }
  const near = cam.dist - 1.2, c = [[-s, -s * 0.8], [s, -s * 0.8], [s, s * 0.8], [-s, s * 0.8]].map(([x, z]) => [x, -0.02, z]), out = []
  c.forEach((a, i) => { // clip what is behind the lens
    const b = c[(i + 1) % 4], za = cam(a).z, zb = cam(b).z
    if (za < near) out.push(a)
    if (za < near !== zb < near) { const t = (near - za) / (zb - za); out.push(mix(a, b, t)) }
  })
  if (out.length > 2) poly(ctx, out.map(cam), BOARD)
}

const run = (pts) => { let s = 0; return pts.map((q, i) => (i ? (s += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])) : 0)) }
function along(pts, len, s) {
  let i = 1
  while (i < pts.length - 1 && len[i] < s) i++
  const t = clamp((s - len[i - 1]) / (len[i] - len[i - 1] || 1))
  return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)]
}
// a reading on its way: a bright dash that runs down the copper
function pulse(ctx, cam, pts, t) {
  if (t <= 0 || t >= 1) return
  const len = run(pts), all = len.at(-1), head = t * (all + 1.4)
  ctx.strokeStyle = '#fffaf3'; ctx.lineCap = 'round'; ctx.beginPath()
  let k = 40
  for (let i = 0; i <= 8; i++) { const [x, z] = along(pts, len, clamp(head - 1.4 + (i / 8) * 1.4, 0, all)), c = cam([x, 0.02, z]); k = c.k; ctx.lineTo(c.x, c.y) }
  ctx.lineWidth = Math.max(3, 0.2 * k); ctx.stroke(); ctx.lineCap = 'butt'
}

function tube(ctx, cam, a, b, r, color, shine = 0.28) {
  const A = cam(a), B = cam(b), wd = r * (A.k + B.k)
  ctx.lineCap = 'butt'
  for (const [c, width, off] of [[color, wd, 0], [`rgb(255 255 255 / ${shine})`, wd * 0.22, -wd * 0.2]]) {
    ctx.strokeStyle = c; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(A.x, A.y + off); ctx.lineTo(B.x, B.y + off); ctx.stroke()
  }
}

const BLACK = ['#241d17', '#120e0a', '#1a1410'], CREAM = ['#f6efe2', '#cfc4b0', '#b9ad98']
// The six probes, drawn in the colours of the real ones. `P(u, y, v)`: u = away from the board.
const PROBES = [
  (ctx, cam, P) => { tube(ctx, cam, P(0, 0.4, 0), P(0.7, 0.4, 0), 0.34, '#2a211a'); tube(ctx, cam, P(0.6, 0.4, 0), P(1.05, 0.4, 0), 0.5, '#2f9fd0'); tube(ctx, cam, P(1.05, 0.4, 0), P(2, 0.4, 0), 0.38, '#cfe9f2') },
  (ctx, cam, P) => { tube(ctx, cam, P(0, 0.35, 0), P(1.3, 0.35, 0), 0.34, '#fbf7ee'); tube(ctx, cam, P(1.3, 0.35, 0), P(1.6, 0.35, 0), 0.24, '#d9d0c0'); for (const v of [-0.12, 0.12]) tube(ctx, cam, P(1.6, 0.35, v), P(2.2, 0.35, v), 0.04, '#c9c2b4') },
  (ctx, cam, P) => { poly(ctx, [P(0, 0.1, -0.42), P(2.5, 0.1, -0.42), P(2.5, 0.1, 0.42), P(0, 0.1, 0.42)].map(cam), '#c9301c'); for (let i = 0; i < 6; i++) tube(ctx, cam, P(0.7, 0.11, -0.3 + i * 0.12), P(2.4, 0.11, -0.3 + i * 0.12), 0.022, '#f3c9a8', 0) },
  (ctx, cam, P) => { tube(ctx, cam, P(0, 0.25, 0), P(0.35, 0.25, 0), 0.2, '#1b1611'); tube(ctx, cam, P(0.3, 0.25, 0), P(2.3, 0.25, 0), 0.15, '#c4beb2', 0.55) },
  (ctx, cam, P) => { tube(ctx, cam, P(0, 0.45, 0), P(2.7, 0.45, 0), 0.36, '#8b9398') },
  (ctx, cam, P) => { tube(ctx, cam, P(0, 0.35, 0), P(0.6, 0.35, 0), 0.3, '#1b1611'); tube(ctx, cam, P(0.6, 0.35, 0), P(2.1, 0.35, 0), 0.25, '#35b6c4', 0.5); tube(ctx, cam, P(2.1, 0.35, 0), P(2.5, 0.35, 0), 0.31, '#e3d9b8', 0.4) },
]

export const SENSOR = { first: FIRE[0], gap: FIRE[1], dur: FIRE[2] }

function parts(ctx, cam, S, p, tall) {
  const drop = part(p, 0.715, 0.775), read = (i) => clamp((p - FIRE[0] - i * FIRE[1]) / FIRE[2])
  // signals first: they run in the copper, under the parts
  for (const l of S.links) {
    if (l.kind === 'sensor' && l.wire === 1) pulse(ctx, cam, [...l.pts].reverse(), (read(l.sensor) - 0.42) / 0.38)
    if (l.kind === 'screen' && !tall && l.wire % 2 === 0 && l.wire / 2 < 5) pulse(ctx, cam, l.pts, (read(l.wire / 2) - 0.7) / 0.3)
  }
  const list = [], solid = (at, size, tones, extra) => list.push({ z: cam([at[0], at[1] + size[1] / 2, at[2]]).z, fn: () => { block(ctx, cam, at, size, tones); extra?.() } })
  const y = (1 - drop) * 6
  if (drop > 0) {
    list.push({ z: -90, fn: () => { ctx.globalAlpha = 0.28 * drop; const g = 0.25 + y * 0.12; poly(ctx, [[-1.7 - g, -2.5 - g], [1.7 + g, -2.5 - g], [1.7 + g, 2.6 + g], [-1.7 - g, 2.6 + g]].map(([a, b]) => cam([a, 0, b])), '#062b1e'); ctx.globalAlpha = 1 } })
    solid([0, y, 0], [1.7, 0.16, 2.5], BLACK, () => {
      ctx.strokeStyle = rgb(COPPER); ctx.lineWidth = Math.max(1.5, 0.09 * cam([0, 0, 0]).k); ctx.beginPath()
      for (let i = 0; i < 7; i++) for (const s of i % 2 ? [1, 0] : [0, 1]) { const c = cam([-1.3 + i * 0.43, y + 0.17, -2.25 + s * 0.75]); ctx.lineTo(c.x, c.y) }
      ctx.stroke()
      block(ctx, cam, [0, y + 0.16, 0.5], [1.4, 0.34, 1.75], ['#ece5d8', '#b7ad9b', '#cbc1af'])
      if (tall) faceText(ctx, cam, 'ESP32', [0.36, y + 0.51, 0.5], [0, 0, -1], [1, 0, 0], 0.86, rgb(INK), { align: 'center' })
      else faceText(ctx, cam, 'ESP32', [0, y + 0.51, 0.1], [1, 0, 0], [0, 0, 1], 0.86, rgb(INK), { align: 'center' })
    })
  }
  S.names.forEach((name, i) => {
    const u = read(i), side = i < 3 ? -1 : 1, row = ROWS[i % 3], set = part(p, 0.735, 0.785)
    if (set > 0) solid([side * (PLUG + 0.35), (1 - set) * 5, row], [0.38, 0.42, 0.68], CREAM)
    const slide = soft(clamp(u / 0.42))
    if (u <= 0) return
    const away = (1 - slide) * 6, tilt = [0.25, -0.12, -0.3, 0.3, 0.1, -0.22][i]
    const P = (a, b, v) => [side * (6.45 + away + a), b, row + tilt * a * 0.6 + v]
    list.push({ z: cam(P(1.2, 0, 0)).z, fn: () => {
      ctx.globalAlpha = clamp(slide * 2)
      const A = cam([side * (PLUG + 0.7), 0.25, row]), M = cam([side * (6.05 + away * 0.5), 0.5, row + tilt]), B = cam(P(0.1, 0.35, 0))
      ctx.strokeStyle = i === 1 ? '#f4eee2' : '#1b1611'; ctx.lineWidth = Math.max(2.5, 0.16 * B.k); ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(M.x, M.y, B.x, B.y); ctx.stroke()
      PROBES[i](ctx, cam, P)
      if (i === 4) block(ctx, cam, P(1.35, 0, 0), [0.55, 0.95, 0.55], BLACK)
      ctx.globalAlpha = 1
    } })
  })
  if (!tall) {
    const set = part(p, 0.745, 0.795)
    if (set > 0) solid([0, (1 - set) * 5, 7.35], [3.3, 0.45, 1.6], BLACK, () => {
      const top = (1 - set) * 5 + 0.46
      poly(ctx, [[-3, 6], [3, 6], [3, 8.7], [-3, 8.7]].map(([a, b]) => cam([a, top, b])), '#0a2f23')
      S.names.forEach((name, i) => {
        const on = soft(clamp((read(i) - 0.82) / 0.18))
        faceText(ctx, cam, name, [i < 3 ? -2.75 : 0.62, top, 6.24 + (i % 3) * 0.82], [1, 0, 0], [0, 0, 1], 0.46, rgb(mix([64, 122, 98], [255, 250, 243], on)), { weight: Math.round(lerp(400, 700, on)) })
      })
    })
  }
  paint(list)
  // names stand next to the probes, upright, over everything
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = '#fffaf3'
  S.names.forEach((name, i) => {
    const on = soft(clamp((read(i) - 0.3) / 0.3)), side = i < 3 ? -1 : 1
    if (on <= 0) return
    const size = tall ? 15 : 21, c = cam([side * (tall ? 9.7 : 7.7), tall ? 0 : 1.1, ROWS[i % 3]])
    ctx.globalAlpha = on; ctx.font = `700 ${size}px "Outfit Variable", sans-serif`
    ctx.fillText(name, c.x, c.y - (tall ? 0 : size * 0.6) + (1 - on) * 14)
  })
  ctx.globalAlpha = 1
}
