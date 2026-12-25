// GET /api/github: the contribution calendar of one public profile, as { taken, start, total, repos, days }.
// Read from GitHub's public pages (no token), at most once an hour; the last good answer is kept.
const USER = process.env.GITHUB_USER || 'akbarimron'
const TTL = 60 * 60_000
let cache = null, asked = 0, pending = null

const get = (url, accept) => fetch(url, { headers: { 'User-Agent': 'hibareit.my.id', Accept: accept }, signal: AbortSignal.timeout(8000) })

export function parse(html) {
  const date = new Map(), days = []
  for (const [tag] of html.matchAll(/<td[^>]*data-date=[^>]*>/g)) {
    const id = tag.match(/ id="([^"]+)"/)?.[1], d = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1]
    if (id && d) date.set(id, d)
  }
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]* for="([^"]+)"[^>]*>([^<]*)</g)) {
    if (date.has(id)) days.push([date.get(id), Number(text.match(/^([\d,]+) contribution/)?.[1]?.replace(',', '') ?? 0)])
  }
  days.sort((a, b) => a[0].localeCompare(b[0]))
  return days
}

async function load() {
  const page = await get(`https://github.com/users/${USER}/contributions`, 'text/html')
  if (!page.ok) throw new Error(`calendar ${page.status}`)
  const days = parse(await page.text())
  if (days.length < 300) throw new Error('calendar changed shape')
  const user = await get(`https://api.github.com/users/${USER}`, 'application/vnd.github+json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
  return {
    taken: days.at(-1)[0], start: days[0][0], total: days.reduce((n, d) => n + d[1], 0),
    ...(Number.isInteger(user?.public_repos) && { repos: user.public_repos }), days: days.map((d) => d[1]),
  }
}

export async function github() {
  if (Date.now() - asked > TTL) {
    asked = Date.now()
    pending = load().then((d) => { cache = d }).catch((e) => { console.error('github:', e.message); asked = Date.now() - TTL + 5 * 60_000 })
  }
  if (!cache) await pending
  return cache
}
