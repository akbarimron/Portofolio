import { block, camera, faceText, paint, poly } from '../../lib/solid'
import { draw } from '../likes/scene'

// One drawing per post, built up by the scroll (p = 0..1). They stand on the page itself, so they
// leave the background alone. `data` = { vault, skills, words, area }, where `area` is the part of the
// canvas the drawing should fill: [centre x, centre y, width, height], as shares of the canvas.
const INK = ['#2b231b', '#120e0a', '#1b1611'], EMBER = ['#e4561f', '#a82f04', '#d23c07']
const PAPER = ['#ffffff', '#d8cdbc', '#f6efe2'], SAND = ['#efe6d8', '#bfb29d', '#d8cbb7']

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const soft = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t
const part = (p, a, b) => soft(clamp((p - a) / (b - a)))
// falls, hits, and gives one small bounce
const fall = (t) => (t < 0.72 ? (t / 0.72) ** 2 : 1 - Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.035)

// a camera that shows `span` units across the area
const areaCam = (w, h, [cx, cy, aw], span, o) => camera({ ...o, w, h, zoom: (((aw * w) / span) * o.dist) / Math.min(w, h), shift: [cx - 0.5, cy - 0.5] })
// the vault scene measures itself by the short side of the canvas
const bare = (w, h, [cx, cy, aw, ah], big) => ({ shift: [cx - 0.5, cy - 0.5], scale: (Math.min(aw * w * 1.18, ah * h) / Math.min(w, h)) * big })

const vault = (ctx, w, h, p, { vault: S, area }) => S && draw(ctx, w, h, 0.02 + p * 0.19, S, { bare: bare(w, h, area, 1.42) })
const mcp = (ctx, w, h, p, { vault: S, area }) => S && draw(ctx, w, h, 0.37 + p * 0.12, S, { bare: bare(w, h, [area[0] - area[2] * 0.11, area[1], area[2], area[3]], 0.78) })

// The laptop that hosts this site. Containers land on its keyboard, then two roads leave it:
// the wide public one through Cloudflare Tunnel, the narrow private one through Tailscale.
const CARGO = [
  { x: 1.75, row: 0, key: 'site', tones: EMBER, ink: '#fffaf3' },
  { x: 1.75, row: 1, text: 'SpeakPrep', tones: PAPER },
  { x: 1.75, row: 2, key: 'static', tones: SAND },
  { x: -1.75, row: 0, text: 'Syncthing', tones: SAND },
  { x: -1.75, row: 1, key: 'panel', tones: PAPER },
]
function server(ctx, w, h, p, { words, area }) {
  const turn = part(p, 0, 1)
  const cam = areaCam(w, h, area, area[2] * w > area[3] * h * 1.4 ? 20 : 14, { yaw: lerp(0.95, 0.42, turn), pitch: lerp(0.62, 0.44, turn), dist: 27, target: [0.6, 1.6, 0.2] })
  ctx.clearRect(0, 0, w, h)

  const flat = (x0, x1, z0, z1, y = 0) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => cam([x, y, z]))
  poly(ctx, flat(-3.8, 4.3, -2.1, 3.1), 'rgb(27 22 17 / 0.1)')

  // the roads come out from under the laptop
  const pub = part(p, 0.5, 0.86), priv = part(p, 0.58, 0.9)
  if (pub > 0) poly(ctx, flat(3.2, 3.2 + pub * 26, -0.95, 1.6), EMBER[2])
  if (priv > 0) poly(ctx, flat(-3.2 - priv * 4.6, -3.2, 0, 1.15), INK[2])
  if (pub > 0.6) faceText(ctx, cam, 'Cloudflare Tunnel', [4.4, 0, -0.72], [1, 0, 0], [0, 0, 1], 0.95, `rgb(255 250 243 / ${clamp((pub - 0.6) * 3)})`)
  if (priv > 0.8) faceText(ctx, cam, 'Tailscale', [-7.1, 0, 0.22], [1, 0, 0], [0, 0, 1], 0.72, `rgb(255 250 243 / ${clamp((priv - 0.8) * 5)})`)
  if (pub > 0.9) faceText(ctx, cam, words.public, [4.4, 0, 1.85], [1, 0, 0], [0, 0, 1], 0.62, INK[2], { weight: 600 })
  if (priv > 0.95) faceText(ctx, cam, words.private, [-6.6, 0, 1.4], [1, 0, 0], [0, 0, 1], 0.62, INK[2], { weight: 600 })

  // lid: a slab leaning back, with this site on it
  const at = (x, u, d = 0) => cam([x, 0.24 + u * 4.75, -2.3 - u * 1.35 - d])
  const face = (x0, x1, u0, u1, d) => [at(x0, u1, d), at(x1, u1, d), at(x1, u0, d), at(x0, u0, d)]
  poly(ctx, face(-3.4, 3.4, 0, 1, 0.22), INK[1])
  poly(ctx, face(-3.4, 3.4, 0, 1), INK[2])
  poly(ctx, face(-3.15, 3.15, 0.05, 0.95), '#fbf9f5')
  poly(ctx, face(-3.15, 3.15, 0.66, 0.72), EMBER[2])
  const down = [0, -0.962, 0.273]
  faceText(ctx, cam, 'hibareit.my.id', [-2.85, 0.24 + 0.91 * 4.75, -2.3 - 0.91 * 1.35], [1, 0, 0], down, 0.82, INK[2])

  const list = [{ z: -99, fn: () => {
    block(ctx, cam, [0, 0, 0], [3.4, 0.24, 2.3], INK)
    poly(ctx, flat(-1, 1, 1.45, 2.1, 0.245), '#3a3027')
  } }]
  CARGO.forEach((c, i) => {
    const t = clamp((p - 0.04 - i * 0.085) / 0.17)
    if (t <= 0) return
    const y = 0.24 + c.row * 1.02 + (1 - fall(t)) * 9, z = -0.35
    list.push({ z: c.row, fn: () => {
      block(ctx, cam, [c.x, y, z], [1.6, 1, 1.35], c.tones)
      ctx.strokeStyle = 'rgb(27 22 17 / 0.16)'; ctx.lineWidth = Math.max(1, cam([c.x, y, z]).k * 0.035)
      ctx.beginPath()
      for (let k = -1.3; k < 1.3; k += 0.24) for (const s of [0.1, 0.9]) { const q = cam([c.x + 1.6, y + s, z + k]); if (s < 0.5) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y) }
      ctx.stroke()
      faceText(ctx, cam, c.text ?? words[c.key], [c.x - 1.42, y + 0.76, z + 1.35], [1, 0, 0], [0, -1, 0], 0.56, c.ink ?? INK[2], { weight: 700 })
    } })
  })
  paint(list)

  // what travels: requests on the public road, my own phone at the end of the private one
  if (pub > 0.95) for (let i = 0; i < 4; i++) {
    const u = (p * 1.6 + i / 4) % 1, x = 4 + (1 - u) * 18
    block(ctx, cam, [x, 0, 1.1], [0.42, 0.2, 0.2], PAPER)
  }
  if (priv > 0.9) {
    const up = part(p, 0.88, 1)
    block(ctx, cam, [-8.5, 0, 0.55], [0.62, 0.14 * up, 1.15], INK)
    poly(ctx, flat(-9, -8, -0.45, 1.55, 0.145 * up), '#fbf9f5')
  }
}

// A tray of folders, one per skill. The agent leafs through them and takes out the one it needs.
function skills(ctx, w, h, p, { skills: group, area }) {
  const n = group.items.length, pick = 2
  const cam = areaCam(w, h, area, Math.max(8.6, (9.4 * area[2] * w) / (area[3] * h)), { yaw: lerp(-0.72, -0.34, part(p, 0, 1)), pitch: lerp(0.66, 0.5, part(p, 0, 1)), dist: 21, target: [0, 2.35, 0.2] })
  ctx.clearRect(0, 0, w, h)
  const side = [2.95, 1.35, 2.9]
  poly(ctx, [[-3.4, -2.9], [3.7, -2.9], [3.7, 3.4], [-3.4, 3.4]].map(([x, z]) => cam([x, 0, z])), 'rgb(27 22 17 / 0.1)')
  block(ctx, cam, [0, 0, -2.75], [side[0], side[1], 0.12], INK)
  block(ctx, cam, [side[0], 0, 0], [0.1, side[1], side[2]], INK)

  const turns = [0, 4, 1, 3], out = part(p, 0.6, 0.86)
  group.items.forEach((name, i) => {
    const z = (i - (n - 1) / 2) * 1.12, k = turns.indexOf(i)
    const u = k < 0 ? 0 : clamp((p - 0.06 - k * 0.125) / 0.2)
    const y = 0.1 + (k < 0 ? out * 2.55 : Math.sin(u * Math.PI) * 0.95), hot = i === pick ? out : 0
    const F = (x, v) => cam([x, y + v, z])
    poly(ctx, [F(-2.7, 3.05), F(2.7, 3.05), F(2.7, 0), F(-2.7, 0)].map((q) => ({ x: q.x + 1.5, y: q.y + 2 })), 'rgb(27 22 17 / 0.28)')
    poly(ctx, [F(-2.7, 3.05), F(2.7, 3.05), F(2.7, 0), F(-2.7, 0)], hot > 0.02 ? mixHex('#f6efe2', '#d23c07', hot) : i % 2 ? '#e2d8c9' : '#f6efe2')
    const ink = hot > 0.5 ? '#fffaf3' : '#1b1611', right = [1, 0, 0], down = [0, -1, 0]
    faceText(ctx, cam, name, [-2.45, y + 2.86, z], right, down, 0.56, ink)
    if (hot > 0.4) {
      const a = clamp((hot - 0.4) * 2.5), tone = `rgb(255 250 243 / ${a})`
      faceText(ctx, cam, 'SKILL.md', [-2.45, y + 2.14, z], right, down, 0.36, tone, { weight: 500 })
      lines(group.note, 36).forEach((l, r) => faceText(ctx, cam, l, [-2.45, y + 1.52 - r * 0.4, z], right, down, 0.295, tone, { weight: 400 }))
    }
  })
  block(ctx, cam, [-side[0], 0, 0], [0.1, side[1], side[2]], INK)
  block(ctx, cam, [0, 0, 2.8], [side[0], side[1], 0.12], INK)
  faceText(ctx, cam, group.label, [-2.6, 1.08, 2.93], [1, 0, 0], [0, -1, 0], 0.72, '#fffaf3')
}
const mixHex = (a, b, t) => `rgb(${[1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t))).join(' ')})`
const lines = (text, max) => text.split(' ').reduce((out, word) => { const l = out.at(-1); if (l && l.length + word.length < max) out[out.length - 1] = `${l} ${word}`; else out.push(word); return out }, []).slice(0, 4)

export const scenes = { vault, mcp, server, skills }
