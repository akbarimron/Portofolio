import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import useCanvas from '../../hooks/useCanvas'
import { drawAthlete } from './draw'
import { blend } from './moves'
import { camera, paint } from '../../lib/solid'

const sit = (t, look) => {
  const a = Math.sin(t * 1.9) * 0.1, b = Math.sin(t * 1.9 + 2.2) * 0.1
  return { hip: [0, 0.12, 0], chest: [0, 0.61, 0.03 + Math.sin(t * 1.1) * 0.006], hand: [0.3, 0.04, -0.03], elbow: [0.6, -0.1, -0.8], foot: [0.11, -0.3, 0.42 + a], footL: [-0.11, -0.3, 0.42 + b], knee: [0.12, 0.5, 1], look }
}
const cheer = (t) => ({ ...sit(t, 0.7), hand: [0.36, 1.16 + Math.sin(t * 9) * 0.04, 0.12], elbow: [1, 0.2, 0.2] })

// The athlete sits on the bar at the end of the page. He looks where the pointer is, and throws his arms
// up when the message is sent. The canvas hangs over the footer so his legs dangle in front of it.
export default function Sitter({ happy, className = '' }) {
  const cv = useRef(null), eye = useRef({ x: 0, y: 0 }), s = useRef({ yaw: 0.35, look: 0.1, joy: 0 })
  const glad = useRef(happy)
  glad.current = happy
  const reduce = useReducedMotion()

  const draw = (dt, time) => {
    const { ctx, w, h } = box.current
    if (!ctx) return
    const k = 1 - Math.exp(-dt * 5), m = s.current
    m.yaw += (0.12 - eye.current.x * 0.75 - m.yaw) * k
    m.look += (eye.current.y - m.look) * k
    m.joy += ((glad.current ? 1 : 0) - m.joy) * k
    const cam = camera({ w, h, yaw: m.yaw, pitch: 0.06, dist: 7, target: [0, 0.42, 0], zoom: 3.1 })
    ctx.clearRect(0, 0, w, h)
    paint(drawAthlete(ctx, blend(sit(time, m.look), cheer(time), m.joy), cam))
  }
  const box = useCanvas(cv, () => draw(1, 0))

  useEffect(() => {
    if (reduce) return undefined
    let id = 0, last = 0
    const loop = (now) => { draw(Math.min(0.1, (now - last) / 1000 || 0.016), now / 1000); last = now; id = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(id); if (e.isIntersecting) id = requestAnimationFrame(loop) })
    io.observe(cv.current)
    const move = (e) => {
      const r = cv.current.getBoundingClientRect()
      eye.current = { x: Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (window.innerWidth * 0.5))), y: Math.max(-1, Math.min(1, (r.top + r.height * 0.3 - e.clientY) / (window.innerHeight * 0.5))) }
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { cancelAnimationFrame(id); io.disconnect(); window.removeEventListener('pointermove', move) }
  }, [reduce]) // eslint-disable-line

  return <canvas ref={cv} aria-hidden="true" className={`pointer-events-none ${className}`} />
}
