import { motion, useReducedMotion } from 'motion/react'
import { kinds, viewport } from '../../lib/motion'

// One entrance, once, when the element scrolls into view. `kind` says how it moves (lib/motion.js).
export default function Reveal({ as = 'div', kind = 'lift', delay = 0, className, style, children, ...rest }) {
  const reduce = useReducedMotion()

  if (reduce) {
    const Plain = as
    return <Plain className={className} style={style} {...rest}>{children}</Plain>
  }

  const Tag = motion[as]
  return (
    <Tag
      className={className}
      style={kind === 'swing' ? { transformOrigin: '50% 0%', ...style } : style}
      variants={kinds[kind]}
      custom={delay}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      {...rest}
    >
      {children}
    </Tag>
  )
}
