// The opening film of the site. window.shoot(n, samples) paints frame n and resolves with a JPEG.
// Every scene is a pure function of time, so any frame can be made on its own.
import { C, FPS, H, SHUTTER, W, box, layer, steps } from './kit'
import { rep } from './rep'
import { name, nameReady, voyage, voyageReady } from './name'
import { mind, mindReady } from './mind'
import { FILMS, RECORD, footage, footageReady, wipe } from './footage'
import { record, recordReady } from './record'
import { street } from './street'
import { worlds, worldsReady } from './worlds'
import { moves } from './moves'

const page = document.createElement('canvas'); page.width = W; page.height = H; document.body.append(page)
const show = page.getContext('2d'), work = layer()
const bag = {} // pictures the current frame needs

// [from, to, draw(ctx, t), async prepare(t)?]
const scenes = [
  [0, 6, (ctx, t) => rep(ctx, t, worlds, bag), (t) => worldsReady(t, bag)],
  [6, 10.04, (ctx, t) => name(ctx, t, bag), (t) => nameReady(t, bag)],
  [10.04, 16, (ctx, t) => voyage(ctx, t, bag), (t) => voyageReady(t, bag)],
  [16, 21, (ctx) => bag.strip && ctx.drawImage(bag.strip, 0, 0, W, H), (t) => mindReady(t, bag)],
  [21, FILMS - 0.1, (ctx, t) => mind(ctx, t, bag), (t) => mindReady(t, bag)],
  [FILMS - 0.1, FILMS + 0.08, (ctx, t) => wipe(ctx, t, FILMS, 'right', (c) => mind(c, t, bag), (c) => footage(c, t, bag)), (t) => footageReady(t, bag)],
  [FILMS + 0.08, RECORD + 0.24, (ctx, t) => { footage(ctx, t, bag); record(ctx, t, bag) }, (t) => Promise.all([footageReady(t, bag), recordReady(t, bag)])],
  [RECORD + 0.24, 34, (ctx, t) => record(ctx, t, bag), (t) => recordReady(t, bag)],
  [34, 38, street],
  [38, 45.01, moves],
]
const sceneAt = (t) => scenes.find((s) => t >= s[0] && t < s[1])

export async function paintAt(ctx, t) {
  const s = sceneAt(t)
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.letterSpacing = '0px'
  if (!s) return box(ctx, 0, 0, W, H, C.canvas)
  await s[3]?.(t)
  ctx.save(); s[2](ctx, t); ctx.restore()
}

window.shoot = async (n, base = 1, quality = 0.95) => {
  const t = n / FPS, samples = steps(t, base), end = (sceneAt(t)?.[1] ?? 1e9) - 1e-4
  if (samples === 1) await paintAt(show, t)
  else for (let k = 0; k < samples; k++) {
    await paintAt(work, Math.min(end, t + (k / samples) * (SHUTTER / FPS)))
    show.globalAlpha = 1 / (k + 1); show.drawImage(work.canvas, 0, 0)
  }
  show.globalAlpha = 1
  const blob = await new Promise((r) => page.toBlob(r, 'image/jpeg', quality)), a = new Uint8Array(await blob.arrayBuffer())
  let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768))
  return btoa(s)
}
document.fonts.load('900 100px "Outfit Variable"').then(() => { window.ready = true })
