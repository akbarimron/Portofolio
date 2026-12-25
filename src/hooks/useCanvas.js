import { useEffect, useRef } from 'react'

// Keeps a canvas at the size of its box. Returns { ctx, w, h } in CSS pixels inside a ref.
export default function useCanvas(ref, onSize, { max = 2 } = {}) {
  const box = useRef({ ctx: null, w: 0, h: 0 })
  const fn = useRef(onSize)
  fn.current = onSize
  useEffect(() => {
    const cv = ref.current
    if (!cv) return undefined
    const ctx = cv.getContext('2d')
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight
      if (!w || !h) return
      const d = Math.min(max, window.devicePixelRatio || 1)
      cv.width = Math.round(w * d); cv.height = Math.round(h * d)
      ctx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0)
      box.current = { ctx, w, h }
      fn.current?.(box.current)
    }
    const ro = new ResizeObserver(size)
    ro.observe(cv)
    size()
    return () => ro.disconnect()
  }, [ref, max])
  return box
}
