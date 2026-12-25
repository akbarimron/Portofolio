// Chapter 5: the screens of the wall become the notes of the vault, the notes lead to the agents, the agents
// to their tools, and those links are laid down as a board with sensors. One word says what each picture is.
import vault from '../../src/data/vault3d.json'
import { agentGroups } from '../../src/data/agents'
import { likes } from '../../src/data/likes'
import { build, draw } from '../../src/components/likes/scene'
import { C, H, W, box, frame, layer, path } from './kit'
import { say } from './count'

const all = build(vault, agentGroups)
export const scene = { ...all, words: all.words.filter((w) => w.gi < 2), names: likes.sensors } // the film stops at the MCP servers
const view = layer(), K = 2 // drawn at half size and enlarged, so its small words stay readable

// where the story of the drawing is at each second
const RUN = [[22, 0.02], [22.4, 0.12], [22.85, 0.2], [23.2, 0.345], [23.75, 0.39], [24.15, 0.446], [24.65, 0.458], [25, 0.728], [25.3, 0.79], [25.95, 0.985], [26.1, 1]]
const WORD = [[21.02, 'Proyek'], [22, 'Obsidian'], [23, 'Agen AI'], [24, 'MCP'], [25, 'IoT']]

export function mind(ctx, t, { strip }) {
  box(ctx, 0, 0, W, H, C.canvas)
  if (t < 22) { if (strip) ctx.drawImage(strip, 0, 0, W, H) } else {
    const [p] = path(RUN, t), v = view
    v.setTransform(K, 0, 0, K, 0, 0); v.globalAlpha = 1; v.letterSpacing = '0px'
    draw(v, W / K, H / K, p, scene, { tall: false, focus: 1 })
    ctx.drawImage(v.canvas, 0, 0)
  }
  say(ctx, WORD, t, 84, 660, { size: 430, wide: 800, depth: 0.24, color: t > 24.92 ? C.paper : C.ink })
}
export const mindReady = async (t, bag) => { bag.strip = t < 22 ? await frame('wall', Math.floor(t * 30 + 1e-6), 'webp') : null }
