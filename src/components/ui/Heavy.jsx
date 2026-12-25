import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'

// A word that puts on weight between two points of `p`. The invisible copy is set at the final
// weight, so the line never reflows while the visible one changes.
function Word({ w, p, a, b, from, to }) {
  const wght = useTransform(p, [a, b], [from, to])
  const settings = useTransform(wght, (v) => `"wght" ${Math.round(v)}`)
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="invisible" style={{ fontVariationSettings: `"wght" ${to}` }}>{w}</span>
      <motion.span className="absolute inset-y-0 left-0" style={{ fontVariationSettings: settings }}>{w}</motion.span>
    </span>
  )
}

// A line of type that gets heavier word by word as it climbs the screen, like loading a bar.
// `progress` (0..1) replaces the scroll position for headings inside a pinned scene.
export default function Heavy({ text, as: Tag = 'h2', from = 150, to = 800, overlap = 0.55, offset = ['start 0.98', 'start 0.45'], progress, className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const done = useMotionValue(1)
  const p = reduce ? done : progress ?? scrollYProgress
  const words = text.split(' ')
  const gap = words.length > 1 ? (1 - overlap) / (words.length - 1) : 0

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => [<Word key={i} w={w} p={p} a={i * gap} b={Math.min(1, i * gap + overlap)} from={from} to={to} />, ' '])}
      </span>
    </Tag>
  )
}
