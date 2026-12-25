import { useEffect, useRef } from 'react'

// Calls `draw(progress, dt, time)` once per frame while `ref` is on screen. `progress` runs 0..1 over the
// scroll length of a pinned section (its height minus one screen) and is eased, so a mouse wheel
// notch becomes a glide. `follow` is how fast it catches up; 0 means exactly at the scroll position.
export default function useScrollFrame(ref, draw, { follow = 9, enabled = true, idle = true } = {}) {
  const fn = useRef(draw)
  fn.current = draw
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return undefined
    let id = 0, last = 0, p = null, seen = false
    const target = () => {
      const r = el.getBoundingClientRect(), run = r.height - window.innerHeight
      return run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : Math.min(1, Math.max(0, 1 - r.bottom / (r.height + window.innerHeight)))
    }
    const loop = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016), to = target()
      last = now
      const before = p
      p = p === null || !follow ? to : p + (to - p) * (1 - Math.exp(-dt * follow))
      if (Math.abs(to - p) < 0.00005) p = to
      if (idle || p !== before) fn.current(p, dt, now / 1000)
      id = seen ? requestAnimationFrame(loop) : 0
    }
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !id) { last = performance.now(); id = requestAnimationFrame(loop) }
    }, { rootMargin: '5% 0px' })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(id) }
  }, [ref, follow, enabled, idle])
}
