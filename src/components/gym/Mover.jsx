import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { frame, moves } from './moves'
import { drawAthlete, mat, rigParts, shadow } from './draw'
import { camera, paint } from '../../lib/solid'

// One movement of the plan, repeated while it is on screen; a still pose with reduced motion.
export default function Mover({ id, label, className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d'), m = moves[id], f = frame(m)
    let raf = 0, t = m.rep * 0.42, last = 0, seen = false, W = 0, H = 0
    const draw = () => {
      const pose = m.pose((t / m.rep) % 1)
      const cam = camera({ w: W, h: H, yaw: (f.yaw * Math.PI) / 180, pitch: 0.12, dist: 6.2, target: [0, f.y, 0], zoom: f.zoom })
      ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.clearRect(0, 0, W, H)
      mat(ctx, cam); shadow(ctx, cam, pose)
      paint([...rigParts(ctx, m.rig, cam), ...drawAthlete(ctx, pose, cam)])
    }
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1)
      W = cv.clientWidth; H = cv.clientHeight
      if (W && H) { cv.width = W * d; cv.height = H * d; draw() }
    }
    const loop = (now) => { t += Math.min(0.05, (now - last) / 1000); last = now; draw(); raf = seen ? requestAnimationFrame(loop) : 0 }
    const ro = new ResizeObserver(size); ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting && !reduce; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } })
    io.observe(cv)
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf) }
  }, [id, reduce])

  return <canvas ref={ref} role="img" aria-label={label} className={`block ${className}`} />
}
