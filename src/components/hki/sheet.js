// The certificate as a real sheet of paper: it hangs from the bar and comes off its roll while the
// camera follows the roll down. The sheet is drawn in thin strips; one that is further away is simply
// narrower, and that is all the perspective it needs. Lengths are in sheet widths.
const W = 1240, H = 1754 / W, D = 2.3
const lerp = (a, b, t) => a + (b - a) * t
const ramp = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

// where each fact is printed on the scan: [middle, height, left, right] in its own pixels
export const ROWS = [[782, 30, 532, 736], [913, 30, 532, 826], [979, 52, 532, 1130], [1025, 30, 532, 628]]
const unrolled = (p) => lerp(0.36, H, ramp(p, 0.02, 0.66))
export const seen = (p) => ROWS.filter((r) => unrolled(p) > r[0] / W + 0.07).length

export function draw(ctx, w, h, p, img, { pan = 0, tall = false, top }) {
  ctx.clearRect(0, 0, w, h)
  const u = unrolled(p), near = ramp(p, 0, 0.14) * (1 - ramp(p, 0.7, 0.94))
  const far = Math.min(w * (tall ? 0.78 : 0.34), (h * (tall ? 0.78 : 0.94) - top) / H)
  const k = lerp(far, tall ? w * 1.42 : Math.min(w * 0.5, h * 0.94), near)
  const cx = pan + (tall ? w * 0.5 - near * k * 0.17 : w * 0.72), tilt = 0.5 * near
  const sin = Math.sin(tilt), cos = Math.cos(tilt)
  // the bar never drops below its place on the wall; the camera only ever lets it leave at the top
  const yr = Math.min(top + (u * cos * k * D) / (D + u * sin), lerp(h, h * (tall ? 0.66 : 0.74), near))
  const at = (y) => { const d = u - y, q = D / (D + d * sin); return { y: yr - d * cos * k * q, k: k * q } }
  const bar = at(0), t = 14 * (bar.k / far)

  if (cx + k > -40 && cx - k < w + 40) {
    // the shadow it throws on the wall
    const foot = at(u)
    ctx.fillStyle = 'rgba(70,14,0,.22)'
    ctx.beginPath()
    ctx.moveTo(cx - bar.k / 2 + 16, bar.y); ctx.lineTo(cx + bar.k / 2 + 16, bar.y)
    ctx.lineTo(cx + foot.k / 2 + 16, foot.y + 20); ctx.lineTo(cx - foot.k / 2 + 16, foot.y + 20)
    ctx.fill()

    // the flat part, strip by strip
    ctx.fillStyle = '#f1e9c9'
    const n = tilt < 0.004 ? 1 : Math.ceil((Math.min(h, foot.y) - Math.max(0, bar.y)) / 3) + 1
    const from = Math.max(0, u - (yr / (k * Math.max(0.2, cos))) * 1.6)
    for (let i = 0; i < n; i++) {
      const a = lerp(from, u, i / n), b = lerp(from, u, (i + 1) / n), A = at(a), B = at(b)
      if (B.y < -4 || A.y > h) continue
      const kk = (A.k + B.k) / 2
      if (img) ctx.drawImage(img, 0, a * W, W, Math.max(0.5, (b - a) * W), cx - kk / 2, A.y, kk, B.y - A.y + 0.8)
      else ctx.fillRect(cx - kk / 2, A.y, kk, B.y - A.y + 0.8)
    }

    // a marker over each fact as it comes off the roll
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = 'rgba(255,146,92,.62)'
    for (const [y, hh, x0, x1] of ROWS) {
      const g = ramp(u, y / W + 0.05, y / W + 0.17)
      if (!g) continue
      const A = at((y - hh / 2) / W), B = at((y + hh / 2) / W)
      ctx.fillRect(cx + (x0 / W - 0.5) * A.k - 5, A.y, ((x1 - x0) / W) * A.k * g + 10, B.y - A.y)
    }
    ctx.globalCompositeOperation = 'source-over'

    // the roll: thinner the more paper has left it
    const left = H - u, r = Math.sqrt((left * 0.0135) / Math.PI) + 0.012 * Math.min(1, left / 0.06)
    if (r > 0.002) {
      const q = D / (D - r * cos), R = r * k * q, yc = yr - r * sin * k * q, x = cx - (k * q) / 2
      let g = ctx.createLinearGradient(0, yc - R * 2.1, 0, yc - R * 0.8)
      g.addColorStop(0, 'rgba(74,52,10,0)'); g.addColorStop(1, 'rgba(74,52,10,.42)')
      ctx.fillStyle = g; ctx.fillRect(cx - k / 2, yc - R * 2.1, k, R * 1.4)
      g = ctx.createLinearGradient(0, yc - R, 0, yc + R)
      for (const [s, c] of [[0, '#d9cb9f'], [0.24, '#fffbea'], [0.5, '#eee3bd'], [0.8, '#c2b07c'], [1, '#927f4d']]) g.addColorStop(s, c)
      ctx.fillStyle = g; ctx.fillRect(x, yc - R, k * q, R * 2)
    }
  }

  // the bar everything on this wall hangs from; on a phone it stays put and the sheet is pulled up behind it
  if (tall) ctx.clearRect(0, 0, w, top)
  ctx.fillStyle = '#1b1611'
  if (tall) ctx.fillRect(0, top - 14, w, 14)
  else ctx.fillRect(0, bar.y - t, w, t)
  if (tall && bar.y < top - 2) return bar.y
  for (const s of [-0.36, 0.36]) ctx.fillRect(cx + (s - 0.018) * bar.k, bar.y - t * 1.35, 0.036 * bar.k, t * 1.35 + 0.035 * bar.k)
  return bar.y
}
