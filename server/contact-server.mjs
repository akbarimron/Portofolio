// Small backend for the self-hosted site (hibareit.my.id): the contact form, and GET /api/github
// (contribution calendar, see github.mjs).
// Caddy forwards POST /api/contact here; the Vercel-style handler in api/contact.js
// does the validation and the Gmail sending, this file only adapts Node's http
// request/response to it and adds a per-IP rate limit.
//
// Env: GMAIL_USER, GMAIL_APP_PASSWORD, optional CONTACT_TO (see api/contact.js), PORT (3000)
import http from 'node:http'
import handler from '../api/contact.js'
import { github } from './github.mjs'

const PORT = Number(process.env.PORT) || 3000
const MAX_BODY = 20_000
const WINDOW = 10 * 60_000
const LIMIT = 5
const hits = new Map() // ip -> timestamps in the current window

function limited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW)
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k)
  return list.length > LIMIT
}

const server = http.createServer((req, res) => {
  const send = (code, obj) => {
    res.statusCode = code
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify(obj))
  }
  if (req.url === '/healthz') return send(200, { ok: true })
  if (req.url.split('?')[0] === '/api/github') {
    github().then((d) => {
      if (!d) return send(502, { error: 'github_unreachable' })
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=1800')
      res.end(JSON.stringify(d))
    })
    return
  }
  if (!req.url.startsWith('/api/contact')) return send(404, { error: 'not_found' })

  const ip = req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress
  if (req.method === 'POST' && limited(ip)) return send(429, { error: 'too_many_requests' })

  let size = 0
  const chunks = []
  req.on('data', (c) => {
    size += c.length
    if (size > MAX_BODY) {
      send(413, { error: 'too_large' })
      req.destroy()
    } else chunks.push(c)
  })
  req.on('end', async () => {
    if (res.writableEnded) return
    let body = null
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null') } catch { body = null }
    const shim = {
      setHeader: (k, v) => res.setHeader(k, v),
      status(code) { res.statusCode = code; return this },
      json(obj) { send(res.statusCode, obj); return this },
    }
    try {
      await handler({ method: req.method, body }, shim)
    } catch (err) {
      console.error('contact: unexpected', err)
      if (!res.writableEnded) send(500, { error: 'server_error' })
    }
  })
})

server.listen(PORT, () => console.log(`contact: listening on :${PORT}`))
