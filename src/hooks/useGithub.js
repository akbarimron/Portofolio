import { useEffect, useState } from 'react'
import snapshot from '../data/github.json'

// The contribution calendar. A snapshot ships with the site, so there is always something to show;
// /api/github (server/github.mjs, refreshed hourly) replaces it with today's numbers when it answers.
export default function useGithub() {
  const [state, setState] = useState({ ...snapshot, live: false })
  useEffect(() => {
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), 6000)
    fetch('/api/github', { signal: stop.signal })
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .then((d) => { if (Array.isArray(d?.days) && d.days.length > 300) setState((s) => ({ ...s, ...d, live: true })) })
      .catch(() => {}) // offline or blocked: the snapshot stays, with its own date
      .finally(() => clearTimeout(timer))
    return () => { clearTimeout(timer); stop.abort() }
  }, [])
  return state
}
