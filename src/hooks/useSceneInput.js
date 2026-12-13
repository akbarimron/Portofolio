import { useEffect, useRef } from 'react'

// Shared input for the 3D layers: pointer position (-1..1, fine pointers only) and
// scroll progress through `el` (0 when its top is at the top of the screen, 1 one
// screen later). Written to a ref, so nothing re-renders while the page moves.
export default function useSceneInput(elRef, { from = 'top' } = {}) {
  const input = useRef({ x: 0, y: 0, progress: 0 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const onMove = (e) => {
      input.current.x = (e.clientX / window.innerWidth) * 2 - 1
      input.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onScroll = () => {
      const el = elRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      // 'top': progress as the block scrolls away; 'enter': as it scrolls into view
      const raw = from === 'top' ? window.scrollY / vh : 1 - r.top / vh
      input.current.progress = Math.min(1, Math.max(0, raw))
    }
    onScroll()
    if (fine) window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [elRef, from])

  return input
}
