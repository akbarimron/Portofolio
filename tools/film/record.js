// Chapter 7: an ember sheet comes down over the last film and the certificate of the RECLAIM video unrolls on it.
import { draw } from '../../src/components/hki/sheet'
import { C, H, W, at, back, box, into, layer, lerp, path, picture, ring } from './kit'
import { beam } from './name'
import { say } from './count'
import { RECORD as FALL } from './footage'

const view = layer(), UP = 33.4 // the tape runs backwards from here
const BIG = [[31.1, 'Hak cipta'], [33.52, '']], WHAT = [[31.5, 'video RECLAIM'], [33.46, '']], WHO = [[32, 'Kementerian Hukum RI'], [33.4, '']]

export function record(ctx, t, { paper }) {
  const edge = at(t, FALL - 0.12, FALL + 0.2, into) * (H + 60)
  if (edge <= 0) return
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, edge); ctx.clip()
  box(ctx, 0, 0, W, H, C.ember)
  // unroll, lean back to the whole page, then back up
  const p = t < UP ? path([[FALL, 0], [31.35, 0.1], [32.35, 0.64], [32.55, 0.69], [33.05, 0.95], [UP, 1]], t)[0] : lerp(1, 0, at(t, UP, 33.92, (v) => into(v, 2)))
  const v = view; v.setTransform(1, 0, 0, 1, 0, 0); v.globalAlpha = 1
  draw(v, W, H, p, paper, { top: 104 })
  const drop = (1 - at(t, FALL + 0.02, FALL + 0.42, (q) => back(q, 0.9))) * -760, away = at(t, 33.72, 33.97, into) * -900
  ctx.drawImage(v.canvas, 0, drop + away + ring(t - 32.5, 4, 8) * 7 + ring(t - 33, 4, 8) * 7)
  say(ctx, BIG, t, 84, 560, { size: 300, wide: 776, color: C.paper })
  say(ctx, WHAT, t, 92, 700, { size: 112, weight: 800, track: -0.035, color: C.paper, depth: 0.3 })
  say(ctx, WHO, t, 94, 806, { size: 66, weight: 600, track: -0.02, color: C.paper, depth: 0.3 })
  ctx.restore()
  if (edge < H + 50) beam(ctx, edge, { tones: [C.ink, '#3d332a', C.deep] })
}
export const recordReady = async (t, bag) => { bag.paper = await picture('/images/porto/hki-reclaim.webp') }
