// One line at a time: its letters roll to the next text on the beat.
import { C, clamp, fit, into, lerp, out, slots, type } from './kit'

const LEAD = 0.08 // letters start a little early, so that they arrive on the beat
const latest = (list, t) => list.findLastIndex((v) => t >= v[0])

function roll(ctx, s, x, base, { size, weight, track, color, depth }, k, dir) { // k(j) = 0 away, 1 in place
  const cap = size * 0.7, room = cap * (1.3 + depth)
  slots(ctx, s, size, weight, track).forEach((l, j) => {
    const v = k(j)
    if (v > 0 && l.ch !== ' ') type(ctx, l.ch, x + l.x + l.w / 2, base + dir * (1 - v) * room, { size, weight: lerp(weight * 0.45, weight, v), track: 0, align: 'center', color })
  })
}
// list = [[second, text], …]; '' lets the last one leave. With `wide` every text gets the size at which it is that wide.
export function say(ctx, list, t, x, base, { size, wide, weight = 900, track = -0.045, color = C.ink, step = 0.026, dur = 0.34, depth = 0 } = {}) {
  t += LEAD
  const i = latest(list, t)
  if (i < 0) return
  const big = (s) => (wide && s ? Math.min(size, fit(ctx, s, wide, weight, track)) : size), u = t - list[i][0], cap = size * 0.7, o = (s) => ({ size: big(s), weight, track, color, depth })
  ctx.save(); ctx.beginPath(); ctx.rect(x - 60, base - cap * 1.14, 2200, cap * (1.24 + depth)); ctx.clip()
  if (i && u < 0.26 && list[i - 1][1] !== list[i][1]) roll(ctx, list[i - 1][1], x, base, o(list[i - 1][1]), (j) => 1 - into(clamp((u - j * step * 0.4) / 0.17), 2), -1)
  if (list[i][1]) roll(ctx, list[i][1], x, base, o(list[i][1]), (j) => (i && list[i - 1][1] === list[i][1] ? 1 : out(clamp((u - 0.05 - j * step) / dur), 4)), 1)
  ctx.restore()
}
