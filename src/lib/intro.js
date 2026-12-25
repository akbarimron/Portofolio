import { useSyncExternalStore } from 'react'

// Shared state of the opening video: 'on' while it covers the page, then 'off'.
// The hero waits for 'off' before it starts its own entrance, and the footer can replay it.
const KEY = 'intro-seen'
const listeners = new Set()

function first() {
  if (typeof window === 'undefined' || window.location.pathname !== '/') return 'off'
  try { if (sessionStorage.getItem(KEY)) return 'off' } catch { /* storage blocked: show it once for this view */ }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on'
}

let state = { phase: first(), replay: false }
const set = (next) => { state = next; listeners.forEach((f) => f()) }

export const openIntro = () => set({ phase: 'on', replay: true })
export const closeIntro = () => {
  try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
  set({ phase: 'off', replay: false })
}

const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f) }
export const useIntro = () => useSyncExternalStore(subscribe, () => state)
