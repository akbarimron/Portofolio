import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'

// The ember bar is the one line that runs through the whole site. Here it closes one section and
// opens the next, growing across the screen with the scroll.
export default function Bar({ from = 'left', className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'start 0.55'] })
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <div ref={ref} aria-hidden="true" className={`h-[14px] overflow-hidden ${className}`}>
      <motion.div className="h-full bg-royal" style={{ scaleX: reduce ? 1 : scaleX, transformOrigin: from === 'left' ? '0% 50%' : '100% 50%' }} />
    </div>
  )
}

// The same bar under load: `bend` (px) pulls its middle down.
export function BendBar({ bend, className = '' }) {
  const rest = useMotionValue(0)
  const d = useTransform(bend ?? rest, (b) => `M-3 30 Q50 ${(30 + b * 2).toFixed(2)} 103 30`)
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true" className={`block h-[60px] w-full overflow-visible ${className}`}>
      <motion.path d={d} fill="none" stroke="var(--color-royal)" strokeWidth="14" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
