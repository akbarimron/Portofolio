// Shared kit of the opening film: colours, easing, lettering, pictures. Times are seconds of film.
import '@fontsource-variable/outfit'

export const W = 1920, H = 1080, FPS = 30, BEAT = 0.5
export const SHUTTER = 0.55 // part of a frame the shutter stays open: this is the motion blur
export const C = { canvas: '#fbf9f5', ice: '#f3ede3', white: '#ffffff', mist: '#e2d8c9', ink: '#1b1611', deep: '#120e0a', ember: '#d23c07', emberDark: '#a32c02', emberLight: '#ea5a22', paper: '#fffaf3', board: '#11694a', copper: '#e8a55c', body: '#554c42' }

// moments in which the picture crosses the screen within a few frames: they need more steps of motion blur
const FAST = [[3.7, 3.72], [7.24, 7.58], [11.36, 11.74], [12.78, 13.06], [14.26, 14.72], [15.8, 16.2], [16.84, 17.1], [17.84, 18.1], [18.36, 18.6], [18.86, 19.1], [19.36, 19.6], [19.86, 20.1], [20.36, 20.6], [24.64, 25.04], [25.86, 26.2], [26.64, 26.94], [27.13, 27.34], [27.39, 27.59], [28.36, 28.64], [28.84, 29.24], [29.4, 29.62], [29.88, 30.28], [30.4, 30.64], [30.74, 31.24], [33.7, 34.3], [37.66, 38.24], [38.38, 38.72], [38.88, 39.22], [39.38, 39.72], [39.88, 40.22], [40.38, 40.72], [40.88, 41.22], [41.4, 41.84]]
export const steps = (t, n) => (n > 1 && FAST.some(([a, b]) => t >= a && t < b) ? Math.min(20, n * 3) : n)

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const soft = (t) => t * t * (3 - 2 * t)
export const out = (t, k = 4) => 1 - (1 - t) ** k
export const into = (t, k = 3) => t ** k
export const back = (t, s = 1.5) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2
// how far `t` is between a and b, eased
export const at = (t, a, b, f = soft) => f(clamp((t - a) / (b - a)))
// a struck thing ringing out: 1 at the hit, then swinging to rest
export const ring = (t, hz = 3, fade = 6) => (t < 0 ? 0 : Math.exp(-t * fade) * Math.cos(t * hz * Math.PI * 2))

// a smooth path through [time, ...values] keys; the speed carries over from key to key
export function path(keys, t) {
  const n = keys.length
  if (t <= keys[0][0]) return keys[0].slice(1)
  if (t >= keys[n - 1][0]) return keys[n - 1].slice(1)
  let i = 0
  while (t > keys[i + 1][0]) i++
  const [t0, ...a] = keys[i], [t1, ...b] = keys[i + 1], d = t1 - t0, u = (t - t0) / d
  const p = keys[i - 1], q = keys[i + 2]
  return a.map((v, j) => {
    const m0 = p ? ((b[j] - p[j + 1]) / (t1 - p[0])) * d : 0, m1 = q ? ((q[j + 1] - v) / (q[0] - t0)) * d : 0
    const u2 = u * u, u3 = u2 * u
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1
  })
}

const FONT = '"Outfit Variable", sans-serif'
export function setFont(ctx, size, weight = 800, track = -0.035) {
  ctx.font = `${Math.round(clamp(weight, 100, 900))} ${size}px ${FONT}`
  ctx.letterSpacing = `${(track * size).toFixed(2)}px`
}
export function type(ctx, s, x, y, { size, weight = 800, track = -0.035, align = 'left', color = C.ink } = {}) {
  setFont(ctx, size, weight, track)
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color
  ctx.fillText(s, x + (align === 'left' ? 0 : align === 'right' ? track * size : (track * size) / 2), y)
}
export function width(ctx, s, size, weight = 800, track = -0.035) { setFont(ctx, size, weight, track); return ctx.measureText(s).width - track * size }
// the size at which `s` is `w` wide
export const fit = (ctx, s, w, weight = 900, track = -0.035) => (w / width(ctx, s, 100, weight, track)) * 100

// where every letter of a line stands at its final weight, so nothing shifts while letters move
export function slots(ctx, s, size, weight = 900, track = -0.035) {
  const list = []
  for (let i = 0; i < s.length; i++) { const w = width(ctx, s.slice(0, i + 1), size, weight, track), one = width(ctx, s[i], size, weight, track); list.push({ ch: s[i], x: w - one, w: one }) }
  return list
}
// Letters that come out of an edge at height `edge` and gain weight on the way. dir -1 = upwards.
export function emerge(ctx, s, x, base, { size, color = C.ink, weight = 900, from = 160, track = -0.035, edge, dir = -1, travel, step = 0.03, dur = 0.5, ease = (v) => out(v, 5) }, t) {
  const list = slots(ctx, s, size, weight, track), run = travel ?? size * 0.86
  ctx.save()
  ctx.beginPath(); if (dir < 0) ctx.rect(-200, edge - H * 2, W + 400, H * 2); else ctx.rect(-200, edge, W + 400, H * 2); ctx.clip()
  list.forEach((l, i) => {
    const k = ease(clamp((t - i * step) / dur))
    if (k <= 0 || l.ch === ' ') return
    type(ctx, l.ch, x + l.x + l.w / 2, base - dir * run * (1 - k), { size, weight: lerp(from, weight, k), track: 0, align: 'center', color })
  })
  ctx.restore()
}

export const box = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h) }
export function layer(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d') }

// pictures: load once, draw many times
const pics = new Map()
export async function picture(url) {
  if (!pics.has(url)) pics.set(url, (async () => { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); return createImageBitmap(await r.blob()) })())
  return pics.get(url)
}
// frames made by the 3D passes and by clips.sh; render.mjs answers these addresses. Only the frame in use is kept in a slot.
const strips = new Map()
export async function frame(name, i, ext = 'jpg', slot = name) {
  const s = strips.get(slot) ?? { i: -1, img: null }
  if (s.i !== i) { s.img?.close?.(); const r = await fetch(`/__frames/${name}/${String(i).padStart(4, '0')}.${ext}`); s.img = r.ok ? await createImageBitmap(await r.blob()) : null; s.i = i; strips.set(slot, s) }
  return s.img
}
export function cover(ctx, img, x, y, w, h, { zoom = 1, fx = 0.5, fy = 0.5 } = {}) {
  if (!img) return box(ctx, x, y, w, h, C.mist)
  const k = Math.max(w / img.width, h / img.height) * zoom, sw = w / k, sh = h / k
  ctx.drawImage(img, (img.width - sw) * fx, (img.height - sh) * fy, sw, sh, x, y, w, h)
}
