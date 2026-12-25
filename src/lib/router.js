import { useSyncExternalStore } from 'react'

// A tiny path router: a handful of pages do not need a library. Caddy already answers every
// unknown path with index.html, so /karya, /kuliah and /blog/<slug> work on reload and when shared.
export const routes = { home: '/', works: '/karya', college: '/kuliah', blog: '/blog', gym: '/kalistenik' }
const known = new Set(Object.values(routes))
const postPath = /^\/blog\/[a-z0-9-]+$/

// the slug of a blog post path (/blog/sculta-3d-cli -> 'sculta-3d-cli'), else null
export const postSlug = (path) => (postPath.test(path) ? path.slice('/blog/'.length) : null)

const listeners = new Set()
const emit = () => listeners.forEach((f) => f())
function subscribe(f) {
  listeners.add(f)
  window.addEventListener('popstate', f)
  return () => {
    listeners.delete(f)
    window.removeEventListener('popstate', f)
  }
}

const current = () => {
  const p = window.location.pathname.replace(/\/+$/, '') || '/'
  return known.has(p) || postPath.test(p) ? p : '/'
}

export const usePath = () => useSyncExternalStore(subscribe, current)

// Scroll to `#id` once the new page has rendered it (its code may still be on the way).
export function scrollToHash(hash, tries = 120) {
  const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  else if (tries > 0) setTimeout(() => scrollToHash(hash, tries - 1), 50)
}

export function navigate(href) {
  const url = new URL(href, window.location.href)
  const samePage = url.pathname === window.location.pathname
  const search = url.search || window.location.search // keeps ?lang=en across pages
  window.history.pushState({}, '', url.pathname + search + url.hash)
  emit()
  if (url.hash) scrollToHash(url.hash)
  else if (!samePage) window.scrollTo({ top: 0, behavior: 'instant' })
}

// Plain anchors stay real links (open in new tab, copy link); a normal click is handled here.
export function onLinkClick(e) {
  const a = e.currentTarget
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return
  const url = new URL(a.href)
  if (url.origin !== window.location.origin) return
  e.preventDefault()
  navigate(a.getAttribute('href'))
}
