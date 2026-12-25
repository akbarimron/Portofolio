// Chapter 2: the name is pressed out of the bar on the drop, the camera runs along the bar to the
// person behind it, and the sea rises with the bar. Chapter 3 is the voyage itself (sea.jsx) with one
// sentence written in the thick bar below it.
import { C, H, W, at, back, box, clamp, fit, frame, into, lerp, out, picture, ring, slots, type } from './kit'
import { FINGER, FROM, STICK, TO, VILLAGE, finger, surface } from './sea-shots'

const TH = 29 // thickness of the bar at the end of chapter 1
export function beam(ctx, y, { x0 = -80, x1 = W + 80, th = TH, bend = () => 0, tones = [C.ember, C.emberLight, C.emberDark] } = {}) {
  const strip = (a, b, color) => {
    ctx.fillStyle = color; ctx.beginPath()
    for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, y + bend(x) + a * th)
    for (let x = x1; x >= x0; x -= 40) ctx.lineTo(x, y + bend(x) + b * th)
    ctx.closePath(); ctx.fill()
  }
  strip(-0.5, 0.5, tones[0]); strip(-0.36, -0.18, tones[1]); strip(0.25, 0.5, tones[2])
}

// ------------------------------------------------------------------ the name
let lay = null
const layout = (ctx) => (lay ??= ['AKBAR', 'IMRON'].map((s) => { const size = fit(ctx, s, 1728, 900, -0.045); return { size, list: slots(ctx, s, size, 900, -0.045) } }))

// a load that travels through the word on the beat: the letters lose weight and get it back
const load = (t, i, hit) => { const u = t - hit - i * 0.035; return u < 0 || u > 0.5 ? 0 : Math.sin(clamp(u / 0.5) * Math.PI) ** 2 }

function word(ctx, k, t, bar) {
  const { size, list } = layout(ctx)[k], up = k === 0, cap = size * 0.7, base = up ? bar - TH / 2 - 26 : bar + TH / 2 + 26 + cap
  ctx.save()
  ctx.beginPath(); if (up) ctx.rect(-400, bar - 2000, W + 800, 2000); else ctx.rect(-400, bar, W + 800, 2000); ctx.clip()
  list.forEach((l, i) => {
    const order = Math.abs(i - 2), p = clamp((t - 6 - order * 0.028) / 0.36), e = back(p, 1.15)
    if (p <= 0) return
    const w = lerp(110, 900, at(t, 6 + order * 0.028, 6.42 + order * 0.028, (v) => out(v, 2))) - 640 * (load(t, up ? i : 4 - i, 6.5) + load(t, up ? 4 - i : i, 7) * (t < 7.4 ? 1 : 0))
    type(ctx, l.ch, 96 + l.x + l.w / 2, base + (up ? 1 : -1) * (1 - e) * (cap + 60), { size, weight: w, track: 0, align: 'center' })
  })
  ctx.restore()
}

// ------------------------------------------------------------------ the person
const PIC = 880 // drawn size of the square character picture
const LINES = [['Web,', 8], ['software,', 8.5], ['motion,', 9], ['3D.', 9.25]]
const SIZE = 188, STEP = 182

const whip = (t) => at(t, 7.18, 7.62, (v) => (v < 0.5 ? 8 * v ** 4 : 1 - 8 * (1 - v) ** 4))
const barY = (t) => (t < 7.18 ? 540 : t < 9.5 ? lerp(540, 846, whip(t)) : surface(t))

export function name(ctx, t, { hero, strip }) {
  const pan = whip(t), y = barY(t), run = 2700, hit = t - 6
  box(ctx, 0, 0, W, H, C.canvas)
  ctx.save()
  // the picture breathes in towards the name until the camera leaves
  const z = 1 + 0.045 * at(t, 6, 7.3, (v) => v) * (1 - pan), roll = -0.012 * at(t, 6, 7.2) * (1 - pan) + 0.03 * Math.sin(pan * Math.PI)
  ctx.translate(W / 2, y); ctx.rotate(roll); ctx.scale(z, z); ctx.translate(-W / 2, -y)
  const shake = (x) => ring(hit, 5.2, 7) * 20 * Math.sin((x / W) * Math.PI * 3) + ring(hit, 3.1, 5) * 15 * Math.sin((x / W) * Math.PI)
  if (pan < 1) { ctx.save(); ctx.translate(-pan * run, 0); word(ctx, 0, t, y); word(ctx, 1, t, y); ctx.restore() }

  if (pan > 0) {
    ctx.save(); ctx.translate((1 - pan) * run, 0)
    ctx.save(); ctx.beginPath(); ctx.rect(-600, -200, W + 1200, y + 200); ctx.clip()
    // lines are pushed up out of the bar, one on every beat
    LINES.forEach(([s, a], i) => {
      const up = LINES.slice(i + 1).reduce((n, l) => n + at(t, l[1] - 0.04, l[1] + 0.3, (v) => out(v, 4)), 0), e = at(t, a - 0.04, a + 0.3, (v) => out(v, 4))
      if (e > 0) type(ctx, s, 90, y - 50 - up * STEP + (1 - e) * (STEP + 70), { size: SIZE, weight: lerp(260, 850, e), track: -0.045, color: i === LINES.length - 1 ? C.ember : C.ink })
    })
    // he comes up behind the bar, dips when the ship lands on his finger, and stays under it while the camera moves in
    const f = t < 9.45 ? { x: FINGER.x, y: FINGER.y, k: 1 } : (() => { const a = finger(9.45), b = finger(t); return { x: b.x, y: b.y, k: b.k / a.k } })()
    const come = at(t, 7.36, 7.86, (v) => back(v, 0.9)), dip = t > 8 ? 13 * Math.exp(-(t - 8) * 6) * Math.sin((t - 8) * 15) : 0, s = PIC * f.k
    if (hero) ctx.drawImage(hero, f.x - 0.345 * s, f.y - 0.072 * s + (1 - come) * 760 + Math.max(-4, dip), s, s)
    ctx.restore()
    const w = at(t, 8.14, 8.5, (v) => out(v, 4))
    if (w > 0 && t < 9.7) { ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H); ctx.clip(); type(ctx, 'Pendidikan Ilmu Komputer, UPI Bandung', 98, y + 118 - (1 - w) * 110, { size: 58, weight: 500, track: -0.02 }); ctx.restore() }
    ctx.restore()
  }
  if (strip) ctx.drawImage(strip, 0, 0, W, H) // the ship, and the sea below the bar
  if (y > -40) beam(ctx, y, { bend: t < 7.2 ? shake : () => 0 })
  ctx.restore()
}
export const nameReady = async (t, bag) => { bag.hero = await picture('/hero/akbar-3d.webp'); bag.strip = t >= FROM ? await frame('sea', Math.floor(t * 30 + 1e-6), 'webp') : null }

// ------------------------------------------------------------------ the voyage
const BAND = 214
const SAY = [['Satu kelas mengemudikan kapal riset', 10.5, VILLAGE], ['untuk memulihkan terumbu karang', VILLAGE + 0.08, STICK], ['lewat stik ESP32 buatan sendiri.', STICK + 0.12, TO]]

export function voyage(ctx, t, { strip }) {
  // the bar comes back as a wide band; it sweeps the screen once to go from the sea to the workbench
  const sweep = t < STICK ? at(t, 14.24, STICK, into) : 1 - at(t, STICK, 14.8, (v) => out(v, 4))
  const h = BAND * at(t, 10.36, 10.7, (v) => back(v, 0.8)) + (H - BAND + 40) * sweep, top = H - h
  if (t >= STICK) box(ctx, 0, 0, W, H, C.canvas)
  const away = t > 15.8 ? at(t, 15.8, TO, into) * -900 : 0
  if (strip) ctx.drawImage(strip, away, 0, W, H)
  if (h > 1) {
    box(ctx, 0, top, W, h + 2, C.ember)
    SAY.forEach(([s, a, b]) => {
      if (t < a || t >= b) return
      const size = 96, e = at(t, a, a + 0.34, (v) => out(v, 4)), base = top + BAND / 2 + size * 0.34
      ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, BAND); ctx.clip()
      type(ctx, s, 96 + away * 0.25, base + (1 - e) * 150, { size, weight: lerp(400, 700, e), track: -0.03, color: C.paper })
      ctx.restore()
    })
  }
}
export const voyageReady = async (t, bag) => { bag.strip = await frame('sea', Math.floor(t * 30 + 1e-6), 'webp') }
