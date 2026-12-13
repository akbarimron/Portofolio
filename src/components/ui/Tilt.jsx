import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

// 3D tilt toward the pointer with a moving glare. Fine pointers only; children keep
// their own layout. `depth` lifts the child layer (`[data-tilt-pop]`) off the card.
export default function Tilt({ className = '', max = 8, children, as = 'div', ...rest }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const sx = useSpring(x, { stiffness: 180, damping: 20 })
  const sy = useSpring(y, { stiffness: 180, damping: 20 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const glare = useTransform([sx, sy], ([gx, gy]) => `radial-gradient(40% 50% at ${gx * 100}% ${gy * 100}%, rgb(255 255 255 / 0.14), transparent 70%)`)
  const Tag = motion[as]

  if (reduce) {
    const Plain = as
    return <Plain className={className} {...rest}>{children}</Plain>
  }

  return (
    <Tag
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width)
        y.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => { x.set(0.5); y.set(0.5) }}
      {...rest}
    >
      {children}
      <motion.span aria-hidden="true" style={{ backgroundImage: glare }} className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]" />
    </Tag>
  )
}
