// Chapter 6: the films, on the drop. Four words are windows and the works run behind their letters;
// then the word gives way and the work fills the screen. The bar makes the cuts in between.
import { C, FPS, H, W, at, back, box, clamp, cover, fit, frame, into, layer, lerp, out, ring, slots, type } from './kit'
import { beam } from './name'

export const FILMS = 26, RECORD = 31 // first and last second of the chapter

// [strip, from, to (seconds of film), first picture, last picture, how the time runs in between]
const SHOTS = {
  dance: ['tari', 25.86, 26.96, 194, 250],
  mask: ['tari', 26.72, 27.32, 290, 305],
  friends: ['genbi-night', 27.14, 27.58, 38, 66],
  pull: ['ibaf-expo', 27.4, 28.14, 250, 294],
  ball: ['super-power', 27.94, 28.7, 106, 163],
  hurl: ['super-power', 28.36, 28.96, 278, 305],
  jungle: ['3d-rumah', 28.84, 29.6, 112, 220],
  dorm: ['3d-asrama', 29.4, 30.14, 0, 92, (v) => out(v, 1.7)],
  rocket: ['storytelling-2025', 29.86, 30.54, 200, 284],
  teaser: ['teaser-orientasi', 30.46, 30.78, 46, 74],
  leaves: ['reclaim-creators', 30.7, 31.3, 157, 178],
}
export async function footageReady(now, bag) {
  const film = (bag.film ??= {}), t = Math.floor(now * FPS + 1e-6) / FPS // one picture per frame, also while the shutter is open
  for (const [k, [strip, a, b, first, last, run = (v) => v]] of Object.entries(SHOTS)) film[k] = t >= a && t < b ? await frame(`clip-${strip}`, Math.round(lerp(first, last, run(clamp((t - a) / (b - a))))), 'jpg', k) : null
}

const glass = layer(), view = layer()
const full = (ctx, img, zoom = 1, o) => cover(ctx, img, 0, 0, W, H, { zoom, ...o })
const words = new Map()
function word(ctx, s, wide, track = -0.045) { // its size, and where every letter stands
  if (!words.has(s)) { const size = fit(ctx, s, wide, 900, track), list = slots(ctx, s, size, 900, track); words.set(s, { size, list, cap: size * 0.7, x: (W - wide) / 2, base: H / 2 + size * 0.35 }) }
  return words.get(s)
}
const letter = (g, L, i, color, weight = 900) => type(g, L.list[i].ch, 0, 0, { size: L.size, weight, track: 0, align: 'center', color })
const mid = (L, i) => L.x + L.list[i].x + L.list[i].w / 2

// bright parts of a film would run into a bright wall, so the film is toned down as long as it is behind letters
function tone(ctx, a) { ctx.globalCompositeOperation = 'multiply'; box(ctx, 0, 0, W, H, `rgb(200 190 176 / ${a})`); ctx.globalCompositeOperation = 'source-over' }
// a wall with letters cut out of it, laid over the picture
function wall(ctx, color, cut) {
  glass.setTransform(1, 0, 0, 1, 0, 0); glass.globalCompositeOperation = 'source-over'; box(glass, 0, 0, W, H, color)
  glass.globalCompositeOperation = 'destination-out'; cut(glass); glass.setTransform(1, 0, 0, 1, 0, 0); glass.globalCompositeOperation = 'source-over'
  ctx.drawImage(glass.canvas, 0, 0)
}

// the bar crosses the screen on the beat and leaves the next picture behind it
const SIDE = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }
export function wipe(ctx, t, hit, side, before, after, tones) {
  const v = at(t, hit - 0.1, hit + 0.07, (q) => (q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2)), [dx, dy] = SIDE[side], long = dx ? W : H
  const go = lerp(-50, long + 50, v), edge = dx + dy > 0 ? go : long - go, push = 210
  if (v < 1) { ctx.save(); ctx.translate(dx * push * v, dy * push * v); before(ctx); ctx.restore() }
  if (v <= 0) return
  ctx.save(); ctx.beginPath()
  if (dx) ctx.rect(dx > 0 ? -10 : edge, 0, dx > 0 ? edge + 10 : W, H); else ctx.rect(0, dy > 0 ? -10 : edge, W, dy > 0 ? edge + 10 : H)
  ctx.clip(); ctx.translate(dx * push * (v - 1), dy * push * (v - 1)); after(ctx); ctx.restore()
  if (v < 1) { ctx.save(); if (dx) { ctx.translate(edge, 0); ctx.rotate(Math.PI / 2); beam(ctx, 0, { x1: H + 80, th: 46, tones }) } else beam(ctx, edge, { th: 46, tones }); ctx.restore() }
}

// ------------------------------------------------------------------ "Video": through the i into the dance
function video(ctx, t, film) {
  const L = word(ctx, 'Video', 1730), v = at(t, 26.64, 26.9, (q) => into(q, 2.3))
  full(ctx, t < 26.75 ? film.dance : film.mask, t < 26.75 ? 1.16 : 1.04 + (t - 26.75) * 0.1, { fy: 0.34 })
  if (v >= 1) return
  tone(ctx, 1 - v)
  const px = mid(L, 1), py = L.base - L.size * 0.25, z = Math.exp(v * Math.log(36)) * (1 + 0.05 * (t - FILMS))
  wall(ctx, C.canvas, (g) => {
    g.translate(lerp(px, W / 2, v), lerp(py, H / 2, v)); g.scale(z, z); g.translate(-px, -py)
    L.list.forEach((l, i) => {
      const x = mid(L, i), born = 25.9 + (x / W) * 0.13, p = clamp((t - born) / 0.26); if (p <= 0) return
      const u = t - 26.25 - i * 0.05, dip = u > 0 && u < 0.4 ? Math.sin((u / 0.4) * Math.PI) ** 2 : 0
      g.save(); g.translate(x, L.base); g.scale(1, Math.max(0.01, back(p, 1.8))); letter(g, L, i, C.ink, lerp(200, 900, out(p, 3)) - 420 * dip); g.restore()
    })
  })
}

// ------------------------------------------------------------------ "VFX": the ball of light sits in the X and breaks out
const rand = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
function vfx(ctx, t, film, before) {
  const L = word(ctx, 'VFX', 1690), cx = mid(L, 2), cy = L.base - L.cap / 2, u = clamp((t - 27.94) / 0.76)
  if (t < 28.62) {
    const s = 1.5, bx = lerp(0.622, 0.54, u) * W * s, by = lerp(0.425, 0.41, u) * H * s, beat = 1 + 0.05 * ring(t - 28, 3, 9)
    const paint = (g) => {
      box(g, 0, 0, W, H, C.ink); if (film.ball) g.drawImage(film.ball, cx - bx, cy - by, W * s, H * s)
      wall(g, C.ember, (q) => { q.translate(W / 2, H / 2); q.scale(beat, beat); q.translate(-W / 2, -H / 2); L.list.forEach((l, i) => { q.save(); q.translate(mid(L, i), L.base); letter(q, L, i, C.ink); q.restore() }) })
    }
    const f = Math.floor((t - 28) * 30 + 1e-6)
    if (f >= 4) paint(ctx)
    else { // the picture tears into slices and falls into place
      view.setTransform(1, 0, 0, 1, 0, 0); paint(view); if (f < 2) before(ctx)
      for (let k = 0, y = 0; y < H; k++) {
        const h = 40 + rand(k, f) * 150, dx = (rand(k + 9, f) - 0.5) * [900, 520, 240, 90][Math.max(0, f)]
        if (f >= 2 || rand(k + 40, f) > (f < 1 ? 0.45 : 0.2)) { ctx.drawImage(view.canvas, 0, y, W, h, dx, y, W, h); if (dx > 0) ctx.drawImage(view.canvas, 0, y, 2, h, 0, y, dx, h); else ctx.drawImage(view.canvas, W - 2, y, 2, h, W + dx, y, -dx, h) }
        y += h
      }
    }
  }
  const r = at(t, 28.38, 28.62, (q) => into(q, 1.9)) * 2150
  if (r > 0) {
    const shake = at(t, 28.6, 28.94, (q) => q * q) * 30, f = Math.floor(t * 30), z = 1.06 + at(t, 28.6, 29, (q) => q * q) * 0.12
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip()
    ctx.translate((rand(f, 1) - 0.5) * shake, (rand(f, 2) - 0.5) * shake); full(ctx, film.hurl, z); ctx.restore()
    if (r < 2140) { ctx.strokeStyle = C.white; ctx.lineWidth = 26 + r * 0.05; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke() }
  }
  const flash = at(t, 28.89, 28.99, (q) => into(q, 1.7)) * 2300
  if (flash > 0) { const m = at(t, 28.88, 28.95), x = lerp(0.52, 0.6, m) * W, y = lerp(0.3, 0.6, m) * H, g = ctx.createRadialGradient(x, y, flash * 0.72, x, y, flash + 1); g.addColorStop(0, C.canvas); g.addColorStop(1, 'rgb(251 249 245 / 0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
}

// ------------------------------------------------------------------ "3D": two blocks with a village on their faces
function blocks(ctx, t, film) {
  const L = word(ctx, '3D', 1450), DEEP = 250, D = 3400
  const yaw = lerp(-1.3, 0.1, at(t, 28.95, 29.27, (q) => back(q, 1.5))) + 0.28 * at(t, 29.2, 29.6, (q) => q), pitch = 0.1, s = Math.sin(yaw), c = Math.cos(yaw)
  box(ctx, 0, 0, W, H, C.canvas)
  const stand = (g, i, z) => { // puts the pen where letter i stands, z = depth of the slice
    const x = mid(L, i) - W / 2, X = x * c + z * s, Z = z * c - x * s, k = D / (D - Z)
    g.setTransform(c * k, 0, 0, k, W / 2 + X * k, H / 2 + (L.base - H / 2 - z * pitch) * k)
  }
  const order = [0, 1].sort((a, b) => (mid(L, a) - mid(L, b)) * -s)
  for (const i of order) {
    for (let k = 0; k <= 44; k++) { const z = lerp(-DEEP / 2, DEEP / 2, k / 44); ctx.save(); stand(ctx, i, z); letter(ctx, L, i, k < 6 ? '#7d2100' : s > 0 ? C.emberDark : C.ember); ctx.restore() }
    glass.setTransform(1, 0, 0, 1, 0, 0); glass.clearRect(0, 0, W, H); stand(glass, i, DEEP / 2 + 1); letter(glass, L, i, C.ink)
    glass.setTransform(1, 0, 0, 1, 0, 0); glass.globalCompositeOperation = 'source-in'; full(glass, film.jungle, 1.3, { fy: 0.42 }); glass.globalCompositeOperation = 'source-over'
    ctx.drawImage(glass.canvas, 0, 0)
  }
}
// the whole picture turns round its upright axis; the next one is on its back
function turn(ctx, a, front, rear) {
  const far = a < Math.PI / 2, img = far ? front : rear, th = far ? a : a - Math.PI, s = Math.sin(th), c = Math.cos(th), D = 2300, N = 120
  box(ctx, 0, 0, W, H, C.ember)
  const place = (x) => { const k = D / (D + x * s); return [W / 2 + x * c * k, k] }
  for (let i = 0; i < N; i++) {
    const x0 = lerp(-W / 2, W / 2, i / N), [a0, k0] = place(x0), [a1, k1] = place(x0 + W / N), k = (k0 + k1) / 2
    ctx.drawImage(img, (i / N) * W, 0, W / N, H, a0, H / 2 - (H / 2) * k, a1 - a0 + 0.7, H * k)
  }
}
function space(ctx, t, film) {
  const a = at(t, 29.42, 29.6, (q) => (q < 0.5 ? 4 * q ** 3 : 1 - 4 * (1 - q) ** 3)) * Math.PI
  if (a <= 0) return blocks(ctx, t, film)
  if (a >= Math.PI) return full(ctx, film.dorm, 1.02)
  if (a < Math.PI / 2) { view.setTransform(1, 0, 0, 1, 0, 0); blocks(view, t, film); view.setTransform(1, 0, 0, 1, 0, 0) } else full(view, film.dorm, 1.02)
  turn(ctx, a, view.canvas, view.canvas)
}

// ------------------------------------------------------------------ "Motion": the letters ride in on a curve and never stand still
function motion(ctx, t, film) {
  const L = word(ctx, 'Motion', 1740, 0), wave = at(t, 30.12, 30.3), grow = 1 + at(t, 30.36, 30.52, (q) => into(q, 3)) * 0.35
  full(ctx, film.rocket, 1.12)
  tone(ctx, 1); wall(ctx, C.white, (g) => {
    g.translate(W / 2, H / 2); g.scale(grow, grow); g.translate(-W / 2, -H / 2)
    L.list.forEach((l, i) => {
      const p = clamp((t - 29.93 - i * 0.028) / 0.3); if (p <= 0) return
      const e = back(p, 1.1), far = 1 - e, sway = Math.sin((t - 30.1) * 9 - i * 0.95) * wave
      g.save(); g.translate(mid(L, i) + far * 880, L.base + far * 160 + Math.sin(clamp(e) * Math.PI) * -250 + sway * 30); g.rotate(far * 1.5 + sway * 0.05)
      letter(g, L, i, C.ink, lerp(260, 900, out(p, 2))); g.restore()
    })
  })
}

export function footage(ctx, t, { film }) {
  const mask = (c) => full(c, film.mask, 1.09, { fy: 0.34 }), friends = (c) => full(c, film.friends, 1.24 + (t - 27.25) * 0.12, { fy: 1 }), pull = (c) => full(c, film.pull, 1.16 + (t - 27.5) * 0.12, { fx: 0.9, fy: 0.6 })
  if (t < 27.14) video(ctx, t, film)
  else if (t < 27.4) wipe(ctx, t, 27.25, 'up', mask, friends)
  else if (t < 28) wipe(ctx, t, 27.5, 'left', friends, pull)
  else if (t < 29) vfx(ctx, t, film, pull)
  else if (t < 29.88) space(ctx, t, film)
  else if (t < 30.5) wipe(ctx, t, 30, 'down', (c) => full(c, film.dorm, 1.02), (c) => motion(c, t, film))
  else if (t < 30.75) full(ctx, film.teaser, 1.2 - at(t, 30.5, 30.66, (q) => out(q, 3)) * 0.17)
  else full(ctx, film.leaves, 1.5 - at(t, 30.75, 30.95, (q) => out(q, 3)) * 0.22, { fx: 0.12, fy: 0.3 })
}
