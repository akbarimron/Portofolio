// Four words cut out of the page. Behind the letters lies the work itself; the camera flies through the
// stem of one letter into the picture, slides along a few works, and backs out of the next word.
const FONT = '"Outfit Variable", ui-sans-serif, sans-serif'
const clamp = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const soft = (t) => t * t * (3 - 2 * t)
const part = (p, a, b) => soft(clamp((p - a) / (b - a)))

// Sets each line as wide as the block and finds the stem the camera flies through (the I, or the D of 3D).
function set(ctx, lines, w, h, tall) {
  const W = w * (tall ? 0.88 : 0.9), gap = tall ? 14 : 0
  ctx.font = `800 100px ${FONT}`
  const rows = lines.map((s) => {
    const m = ctx.measureText(s), fs = (W / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight)) * 100
    const i = s.indexOf('I')
    const stem = i >= 0 ? ctx.measureText(s.slice(0, i)).width + ctx.measureText('I').width / 2 : s === '3D' ? ctx.measureText('3').width + 17 : null
    return { s, fs, left: m.actualBoundingBoxLeft, stem }
  })
  const room = h * (tall ? 0.6 : 0.62), need = rows.reduce((n, r) => n + r.fs * 0.7, 0) + gap * (rows.length - 1), k = Math.min(1, room / need)
  let y = (tall ? h * 0.42 : h * 0.44) - (need * k) / 2, eye = null
  for (const r of rows) {
    r.fs *= k; r.y = y + r.fs * 0.7; r.x = (w - W * k) / 2 + (r.left * r.fs) / 100
    y += r.fs * 0.7 + gap * k
    if (r.stem !== null && !eye) eye = { x: r.x + (r.stem * r.fs) / 100, y: r.y - r.fs * 0.35, wide: r.fs * 0.13 }
  }
  return { rows, eye, max: (Math.max(w, h * 0.3) * 1.15) / eye.wide }
}

// `film` is the running video of a work; until its first frame is there, and without it, the still `img` stands in.
function cover(ctx, pic, w, h, x, zoom) {
  const src = pic.film ?? pic.img
  if (!src) { ctx.fillStyle = '#1b1611'; ctx.fillRect(x, 0, w + 1, h); return }
  const W = src.videoWidth || src.naturalWidth, H = src.videoHeight || src.naturalHeight
  const [cx, cy, cw, ch] = (!pic.film && pic.crop) || [0, 0, 1, 1], iw = W * cw, ih = H * ch
  const k = Math.max(w / iw, h / ih) * zoom, sw = w / k, sh = h / k, [fx, fy] = pic.at ?? [0.5, 0.5]
  ctx.drawImage(src, W * cx + (iw - sw) * fx, H * cy + (ih - sh) * fy, sw, sh, x, 0, w + 1, h)
}

export const caption = (p) => (p < 0.35 ? 0 : p < 0.655 ? 1 : p < 0.86 ? 2 : 3)
// first and last picture on screen at this point of the scroll
export const onScreen = (p) => (p < 0.24 ? [0, 0] : p < 0.31 ? [0, 1] : p < 0.33 ? [1, 1] : p < 0.4 ? [1, 2] : p < 0.6 ? [2, 2] : p < 0.67 ? [2, 3] : p < 0.785 ? [3, 3] : p < 0.84 ? [3, 4] : p < 0.89 ? [4, 5] : [5, 5])

// pics: 0,1 = first word, 2 = second, 3,4 = third, 5 = fourth
export function draw(ctx, w, h, p, words, pics) {
  const tall = h > w
  ctx.clearRect(0, 0, w, h)
  const view = (strip, zoom = 1) => { const i = Math.floor(strip), f = strip - i; cover(ctx, pics[i], w, h, -f * w, zoom); if (f > 0.001) cover(ctx, pics[i + 1], w, h, (1 - f) * w, zoom) }
  const word = (i, z, strip, dy = 0) => {
    const s = set(ctx, words[i], w, h, tall), t = clamp(z), k = s.max ** t
    ctx.save()
    if (dy) { ctx.beginPath(); ctx.rect(0, dy > 0 ? dy : 0, w, dy > 0 ? h : h + dy); ctx.clip() }
    if (t < 0.995) {
      const ex = lerp(s.eye.x, w / 2, soft(t)), ey = lerp(s.eye.y, h / 2, soft(t)) + dy
      ctx.save()
      ctx.translate(ex, ey); ctx.scale(k, k); ctx.translate(-s.eye.x, -s.eye.y)
      ctx.fillStyle = '#000'
      for (const r of s.rows) { ctx.font = `800 ${r.fs}px ${FONT}`; ctx.fillText(r.s, r.x, r.y) }
      ctx.restore()
      ctx.globalCompositeOperation = 'source-in'
    }
    view(strip, 1.16 - 0.16 * t)
    ctx.restore()
  }

  if (p < 0.34) word(0, part(p, 0.09, 0.26), part(p, 0.24, 0.31) * 1)
  else if (p < 0.6) word(1, 1 - part(p, 0.41, 0.56), 1 + part(p, 0.33, 0.4))
  else if (p < 0.67) { const t = part(p, 0.6, 0.67); word(1, 0, 2, -t * h); word(2, 0, 3, (1 - t) * h) }
  else if (p < 0.84) word(2, part(p, 0.69, 0.8), 3 + part(p, 0.785, 0.84))
  else word(3, 1 - part(p, 0.88, 0.985), 4 + part(p, 0.84, 0.89))

  ctx.globalCompositeOperation = 'destination-over'
  ctx.fillStyle = '#fbf9f5'; ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
}
