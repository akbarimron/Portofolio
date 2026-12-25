// Graf tautan vault Obsidian: membaca semua [[wikilink]] di vault, lalu menulis vault3d.json (dipakai
// section Kesukaan dan blog, salin ke src/data/), gambar SVG datar, dan stats.json (jumlah catatan, tautan, hub).
//   npm i --no-save d3-force
//   node tools/vault-graph.mjs /srv/obsidian/College out/
// Folder .obsidian, .trash, copilot (riwayat chat plugin) dan thumbnails tidak dihitung.
import fs from 'node:fs'
import path from 'node:path'
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceX, forceY, forceCollide } from 'd3-force'

const [vault, out] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })

const SKIP = new Set(['.trash', '.obsidian', 'copilot', 'thumbnails', 'graphify-out', 'node_modules'])
const files = []
;(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP.has(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (e.name.endsWith('.md')) files.push(path.relative(vault, p))
  }
})(vault)

const base = (f) => path.basename(f, '.md').toLowerCase()
const byBase = new Map()
for (const f of files) {
  const b = base(f)
  if (!byBase.has(b)) byBase.set(b, [])
  byBase.get(b).push(f)
}
const byPath = new Map(files.map((f) => [f.replace(/\.md$/, '').toLowerCase(), f]))

function resolve(target, from) {
  let t = target.split('|')[0].split('#')[0].split('^')[0].trim().replace(/\\$/, '')
  if (!t) return null
  if (/\.(png|jpe?g|gif|webp|svg|pdf|mp4|mp3|canvas|base|excalidraw|html|zip)$/i.test(t)) return null
  t = t.replace(/\.md$/i, '')
  const lower = t.toLowerCase()
  if (byPath.has(lower)) return byPath.get(lower)
  const cands = byBase.get(path.basename(lower)) || []
  if (cands.length === 1) return cands[0]
  if (cands.length > 1) {
    const dir = path.dirname(from)
    return cands.find((c) => path.dirname(c) === dir) || cands.sort((a, b) => a.length - b.length)[0]
  }
  return null
}

const edgeSet = new Set()
let occurrences = 0
let unresolved = 0
const re = /!?\[\[([^\]\n]+?)\]\]/g
for (const f of files) {
  // ignore code blocks so example syntax does not count as a link
  const text = fs.readFileSync(path.join(vault, f), 'utf8').replace(/```[\s\S]*?```/g, '')
  for (const m of text.matchAll(re)) {
    const raw = m[1]
    if (/\.(png|jpe?g|gif|webp|svg|pdf|mp4|mp3)/i.test(raw.split('|')[0])) continue
    const to = resolve(raw, f)
    if (!to) { unresolved++; continue }
    occurrences++
    if (to === f) continue
    const key = [f, to].sort().join('\u0000')
    edgeSet.add(key)
  }
}

const top = (f) => f.split(path.sep)[0].replace(/\.md$/, '')
const isAI = (f) => f.startsWith(path.join('1_Bookmarks notes', '1_AI TOOLS'))
const nodes = files.map((f) => ({ id: f, title: path.basename(f, '.md'), top: top(f), ai: isAI(f), deg: 0 }))
const idx = new Map(nodes.map((n, i) => [n.id, i]))
const links = [...edgeSet].map((k) => {
  const [a, b] = k.split('\u0000')
  nodes[idx.get(a)].deg++
  nodes[idx.get(b)].deg++
  return { source: idx.get(a), target: idx.get(b) }
})

const perFolder = {}
for (const n of nodes) perFolder[n.top] = (perFolder[n.top] || 0) + 1
const stats = {
  generatedAt: new Date().toISOString().slice(0, 10),
  notes: nodes.length,
  uniqueLinks: links.length,
  resolvedLinkOccurrences: occurrences,
  unresolvedLinks: unresolved,
  orphans: nodes.filter((n) => n.deg === 0).length,
  aiToolsNotes: nodes.filter((n) => n.ai).length,
  perFolder,
  topHubs: [...nodes].sort((a, b) => b.deg - a.deg).slice(0, 12).map((n) => ({ title: n.title, links: n.deg })),
}
fs.writeFileSync(path.join(out, 'stats.json'), JSON.stringify(stats, null, 2))

// ---------- drawing ----------
const C = { bg: '#fbf9f5', edge: '#b9ab9b', ink: '#1b1611', royal: '#d23c07', sky: '#c2185b', hint: '#a39686', body: '#5a5147' }
const colorOf = (n) => (n.ai ? C.royal : n.top === '3_Projects' ? C.sky : n.top === '2_College' ? C.ink : C.hint)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function layout(ns, ls, W, H, { charge = -26, dist = 26, seed = 1 } = {}) {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  ns.forEach((n) => { n.x = (rnd() - 0.5) * W * 0.6; n.y = (rnd() - 0.5) * H * 0.6 })
  const sim = forceSimulation(ns)
    .force('link', forceLink(ls).distance(dist).strength(0.35))
    .force('charge', forceManyBody().strength(charge).distanceMax(400))
    .force('center', forceCenter(0, 0))
    .force('x', forceX(0).strength(0.045))
    .force('y', forceY(0).strength(0.07))
    .force('collide', forceCollide((n) => radius(n) + 1.5))
    .stop()
  for (let i = 0; i < 600; i++) sim.tick()
  // fit into the frame
  const pad = 40
  const xs = ns.map((n) => n.x), ys = ns.map((n) => n.y)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.min((W - pad * 2) / (x1 - x0 || 1), (H - pad * 2) / (y1 - y0 || 1))
  ns.forEach((n) => { n.px = pad + (n.x - x0) * k + ((W - pad * 2) - (x1 - x0) * k) / 2; n.py = pad + (n.y - y0) * k + ((H - pad * 2) - (y1 - y0) * k) / 2 })
}
const radius = (n) => 2.2 + Math.sqrt(n.deg) * 1.15

function svg(ns, ls, W, H, { labels = [], legend = true, edgeOpacity = 0.32 } = {}) {
  const r1 = (v) => Math.round(v * 10) / 10
  let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`
  o += `<rect width="${W}" height="${H}" fill="${C.bg}"/>`
  o += `<g stroke="${C.edge}" stroke-width="0.7" stroke-opacity="${edgeOpacity}">`
  for (const l of ls) o += `<line x1="${r1(l.source.px)}" y1="${r1(l.source.py)}" x2="${r1(l.target.px)}" y2="${r1(l.target.py)}"/>`
  o += `</g><g>`
  const sorted = [...ns].sort((a, b) => (a.ai === b.ai ? 0 : a.ai ? 1 : -1))
  for (const n of sorted) o += `<circle cx="${r1(n.px)}" cy="${r1(n.py)}" r="${r1(radius(n))}" fill="${colorOf(n)}"${n.deg === 0 ? ' fill-opacity="0.45"' : ''}/>`
  o += `</g>`
  if (labels.length) {
    o += `<g font-family="Outfit Variable, Outfit, sans-serif" font-size="13" font-weight="500" fill="${C.ink}" paint-order="stroke" stroke="${C.bg}" stroke-width="4" stroke-linejoin="round">`
    const boxes = []
    const hit = (b) => b.x < 8 || b.x + b.w > W - 8 || b.y < 8 || boxes.some((o2) => b.x < o2.x + o2.w && b.x + b.w > o2.x && b.y < o2.y + o2.h && b.y + b.h > o2.y)
    for (const n of [...labels].sort((a, b) => b.deg - a.deg)) {
      const t = short(n.title.replace(/^00_/, '').replace(/\s*\([^)]*\)\s*$/, ''))
      const w = t.length * 7.1, h = 16, r = radius(n)
      const right = { x: n.px + r + 4, y: n.py - 10, w, h }
      const left = { x: n.px - r - 4 - w, y: n.py - 10, w, h }
      const b = !hit(right) ? right : !hit(left) ? left : null
      if (!b) continue
      boxes.push(b)
      o += `<text x="${r1(b.x)}" y="${r1(b.y + 13)}">${esc(t)}</text>`
    }
    o += `</g>`
  }
  if (legend) {
    const items = [[C.royal, 'AI Tools'], [C.sky, 'Projects'], [C.ink, 'College'], [C.hint, 'Lainnya']]
    o += `<g font-family="Outfit Variable, Outfit, sans-serif" font-size="14" fill="${C.body}">`
    items.forEach(([c, t], i) => { o += `<rect x="${24 + i * 112}" y="${H - 34}" width="10" height="10" fill="${c}"/><text x="${40 + i * 112}" y="${H - 25}">${t}</text>` })
    o += `</g>`
  }
  return o + `</svg>`
}
const short = (t) => (t.length > 34 ? t.slice(0, 32).trimEnd() + '…' : t)

// 1. whole vault
{
  const ns = nodes.map((n) => ({ ...n }))
  const ls = links.map((l) => ({ source: ns[l.source], target: ns[l.target] }))
  layout(ns, ls, 1600, 1000, { charge: -22, dist: 22 })
  fs.writeFileSync(path.join(out, 'vault-graph.svg'), svg(ns, ls, 1600, 1000))
}

// 2. ego graph of one folder: its notes plus every note they link to
function folderGraph(test, file, labelMin, W = 1400, H = 900) {
  const keep = new Set()
  nodes.forEach((n, i) => test(n) && keep.add(i))
  links.forEach((l) => { if (keep.has(l.source) || keep.has(l.target)) { keep.add(l.source); keep.add(l.target) } })
  const map = new Map()
  const ns = [...keep].map((i) => { const n = { ...nodes[i], deg: 0, inside: test(nodes[i]) }; map.set(i, n); return n })
  const ls = links.filter((l) => keep.has(l.source) && keep.has(l.target)).map((l) => {
    const s = map.get(l.source), t = map.get(l.target); s.deg++; t.deg++
    return { source: s, target: t }
  })
  layout(ns, ls, W, H, { charge: -150, dist: 60, seed: 3 })
  const labels = ns.filter((n) => n.inside).sort((a, b) => b.deg - a.deg).slice(0, labelMin)
  fs.writeFileSync(path.join(out, file), svg(ns, ls, W, H, { labels, edgeOpacity: 0.5 }))
  return { notes: ns.length, inside: ns.filter((n) => n.inside).length, links: ls.length, labelled: labels.length }
}
// 3. the whole vault in 3D for the site (src/data/vault3d.json): a small force layout of our own,
// because d3-force only works in two dimensions. Only hub titles from the AI Tools folder are kept.
{
  const n = nodes.length, r = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7)
  const P = nodes.map((d) => { const k = d.ai ? 0.35 : 1; return [(r() - 0.5) * 300 * k, (r() - 0.5) * 300 * k, (r() - 0.5) * 300 * k] })
  const V = P.map(() => [0, 0, 0])
  for (let it = 0; it < 420; it++) {
    const cool = 1 - it / 460
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], dz = P[i][2] - P[j][2], d2 = dx * dx + dy * dy + dz * dz + 30
      if (d2 > 60000) continue
      const f = 46 / d2 / Math.sqrt(d2) * 8
      V[i][0] += dx * f; V[i][1] += dy * f; V[i][2] += dz * f; V[j][0] -= dx * f; V[j][1] -= dy * f; V[j][2] -= dz * f
    }
    for (const l of links) {
      const a = P[l.source], b = P[l.target], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1
      const f = ((d - 24) / d) * 0.045 / Math.sqrt(Math.min(nodes[l.source].deg, nodes[l.target].deg) || 1) * 1.6
      V[l.source][0] += dx * f; V[l.source][1] += dy * f; V[l.source][2] += dz * f; V[l.target][0] -= dx * f; V[l.target][1] -= dy * f; V[l.target][2] -= dz * f
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { V[i][k] = (V[i][k] - P[i][k] * (nodes[i].deg ? 0.004 : 0.0025)) * 0.86; P[i][k] += V[i][k] * cool }
  }
  const R = Math.max(...P.map((p, i) => (nodes[i].deg ? Math.hypot(...p) : 0)))
  const g = (d) => (d.ai ? 1 : d.top === '3_Projects' ? 2 : d.top === '2_College' ? 3 : 0)
  const clean = (t) => t.replace(/^[0-9_ ]+/, '').replace(/\s*\([^)]*\)\s*$/, '')
  const seen = new Set()
  const hubs = nodes.map((d, i) => [i, d]).filter(([, d]) => d.ai && !/^Ringkasan/.test(clean(d.title))).sort((a, b) => b[1].deg - a[1].deg)
    .filter(([, d]) => !seen.has(clean(d.title)) && seen.add(clean(d.title))).slice(0, 14)
  fs.writeFileSync(path.join(out, 'vault3d.json'), JSON.stringify({
    counted: stats.generatedAt, notes: n, links: links.length, mentions: occurrences, ai: stats.aiToolsNotes,
    nodes: P.flatMap((p, i) => [...p.map((v) => Math.round(Math.max(-1.3, Math.min(1.3, v / R)) * 1000)), nodes[i].deg, g(nodes[i])]),
    edges: links.flatMap((l) => [l.source, l.target]), labels: Object.fromEntries(hubs.map(([i, d]) => [i, clean(d.title)])),
  }))
}
stats.aiToolsGraph = folderGraph((n) => n.ai, 'ai-tools-graph.svg', 16)
stats.projectsGraph = folderGraph((n) => n.top === '3_Projects', 'projects-graph.svg', 14)
fs.writeFileSync(path.join(out, 'stats.json'), JSON.stringify(stats, null, 2))
console.log(JSON.stringify(stats, null, 2))
