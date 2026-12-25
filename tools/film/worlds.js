// What flashes by behind the muscle-up of chapter 1: a second of everything that follows.
import data from '../../src/data/github.json'
import { draw } from '../../src/components/likes/scene'
import { C, H, W, box, cover, frame, layer, picture } from './kit'
import { scene } from './mind'

const view = layer(), TONE = ['#ebe6dd', '#74c686', '#43a45c', '#237a40', '#0f4f27'], max = Math.max(...data.days)
export const worlds = {
  sea: (ctx, u, t, bag) => { if (bag.sea) cover(ctx, bag.sea, 0, 0, W, H, { zoom: 1.04 + u * 0.1 }) },
  board: (ctx, u) => {
    view.setTransform(1.5, 0, 0, 1.5, 0, 0); view.globalAlpha = 1; view.letterSpacing = '0px'
    draw(view, W / 1.5, H / 1.5, 0.9 + u * 0.12, scene, { tall: false, focus: 1, bare: { shift: [0, 0.03], scale: 1.55 } })
    ctx.drawImage(view.canvas, 0, 0)
  },
  film: (ctx, u, t, bag) => cover(ctx, bag.reel, 0, 0, W, H, { zoom: 1.42 - u * 0.3, fx: 0, fy: 0.3 }),
  paper: (ctx, u, t, bag) => {
    box(ctx, 0, 0, W, H, C.ember)
    if (!bag.paper) return
    ctx.save(); ctx.translate(W / 2, H * 0.62); ctx.rotate(-0.1 + u * 0.12); ctx.scale(1 + u * 0.24, 1 + u * 0.24)
    box(ctx, -690 + 26, -960 + 30, 1380, 1952, 'rgba(70,14,0,.35)'); ctx.drawImage(bag.paper, -690, -960, 1380, 1952); ctx.restore()
  },
  street: (ctx, u) => { // seven days high, thirteen weeks wide
    box(ctx, 0, 0, W, H, C.white)
    const s = H / 7, from = 28 * 7
    for (let w = 0; w < 14; w++) for (let d = 0; d < 7; d++) { const n = data.days[from + w * 7 + d]; box(ctx, w * s - u * 320 + 9, d * s + 9, s - 18, s - 18, TONE[n ? Math.min(4, Math.ceil((n / max) * 4 - 1e-9)) : 0]) }
  },
}
export const worldsReady = async (t, bag) => { bag.paper = await picture('/images/porto/hki-reclaim.webp'); bag.sea = t >= 3.74 && t < 4.26 ? await frame('sea', 355 + Math.floor((t - 3.75) * 30 + 1e-6), 'webp') : null; bag.reel = t >= 4.99 && t < 5.26 ? await frame('clip-tari', 72 + Math.floor((t - 5) * 30 + 1e-6) * 2, 'jpg', 'reel') : null }
