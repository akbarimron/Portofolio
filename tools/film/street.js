// Chapter 8: the contribution calendar as a street, run from end to end.
import data from '../../src/data/github.json'
import { build, draw, scene } from '../../src/components/github/calendar'
import { C, H, W, at, box, clamp, into, layer, lerp, out, path, type, width } from './kit'
import { say } from './count'

const cal = build(data), view = layer()
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const RUN = [[34, 0], [34.35, 0.09], [34.85, 0.255], [36.95, 0.82], [37.5, 0.965], [38, 1]]
const spot = (t) => path(RUN, t)[0]

// contributions of all days he has already passed
function sofar(z) { const w = clamp(z / (cal.weeks - 1)) * (cal.weeks - 1); return cal.sum[Math.min(cal.sum.length - 1, Math.floor(w * 7))] }

// the ember wall of the certificate comes apart into the days of the year, from the middle outwards
function shatter(ctx, t, tops, z, ox, oy) {
  const [a, week, day] = [220, 227, 221].map((i) => tops.find((q) => q[0] === i)), pitch = (week[1] - a[1]) * z, n = Math.ceil(1200 / pitch), m = Math.ceil(900 / pitch)
  for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) {
    const x = (a[1] + i * (week[1] - a[1]) + j * (day[1] - a[1])) * z + ox, y = (a[2] + i * (week[2] - a[2]) + j * (day[2] - a[2])) * z + oy
    const late = 34 + Math.hypot(x - W / 2, y - H / 2) * 0.00009, side = pitch * 1.04 * (1 - at(t, late, late + 0.17, (q) => q ** 1.6))
    if (side > 0) box(ctx, x - side / 2, y - side / 2, side, side, C.ember)
  }
}

export function street(ctx, t) {
  const p = spot(t), v = view, going = at(t, 34.5, 34.8) * (1 - at(t, 36.85, 37.15))
  box(ctx, 0, 0, W, H, C.white)
  // it opens inside the busiest weeks and falls back until the whole year is in the picture
  const far = at(t, 34, 34.42, (q) => out(q, 4)), z = lerp(5.2, 1, far), low = 84 * at(t, 34.45, 35) * (1 - at(t, 37.4, 38))
  const ox = lerp(W / 2, 1130, far) - 1130 * z, oy = lerp(H / 2, 700, far) - 700 * z
  v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, W, H); v.setTransform(z, 0, 0, z, ox, oy); v.globalAlpha = 1; v.letterSpacing = '0px'
  const got = draw(v, W, H, p, cal, { speed: going, months: MONTHS, tall: false, stride: 6.1 })
  // the camera closes in on him with his arms up: the next picture starts there
  const near = at(t, 37.35, 38, into), k = lerp(1, 4.4, near), m = got.runner
  ctx.save(); ctx.translate(lerp(m.x, W / 2, near) - m.x * k, lerp(m.y + low, 590, near) - m.y * k); ctx.scale(k, k)
  ctx.drawImage(v.canvas, 0, 0); ctx.restore()
  if (t < 34.3) shatter(ctx, t, got.tops, z, ox, oy)

  const n = t < 34.8 ? '0' : `${t > 36.95 ? cal.total : sofar(scene(p, cal, false).z)}`, gone = at(t, 37.4, 37.7, into)
  if (t >= 34.32 && gone < 1) {
    ctx.save(); ctx.translate(0, -gone * 460)
    const come = at(t, 34.32, 34.62, (q) => out(q, 4)), size = 318, right = 84 + width(ctx, '808', size, 900, -0.045)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 60, W, 250); ctx.clip()
    type(ctx, n, right, 296 + (1 - come) * 300, { size, weight: 900, track: -0.045, align: 'right' })
    ctx.restore()
    say(ctx, [[34.46, 'kontribusi GitHub'], [40, '']], t, right + 44, 178, { size: 112, weight: 800, track: -0.035, depth: 0.3 })
    say(ctx, [[34.58, 'dalam setahun'], [40, '']], t, right + 44, 296, { size: 112, weight: 800, track: -0.035, depth: 0.3 })
    ctx.restore()
  }
}
