import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import SafeImage from '../../components/ui/SafeImage'
import SectionHeading from '../../components/ui/SectionHeading'
import useMedia from '../../hooks/useMedia'
import { posterOf } from '../../lib/poster'
import { useLang } from '../../i18n/context'

// Sheets pinned by their top edge. The columns pass at different speeds, and every sheet swings with the scroll.
function Column({ items, p, swing, shift, onOpen }) {
  const { t } = useLang()
  const y = useTransform(p, [0, 1], shift)
  return (
    <motion.ul className="flex flex-col gap-10 md:gap-14" style={{ y }}>
      {items.map(({ item, i }) => (
        <li key={item.title}>
          <motion.button type="button" onClick={() => onOpen(i)} aria-label={t('work.view', { title: item.title })} className="press group relative block w-full origin-top" style={{ rotate: swing }}>
            <span aria-hidden="true" className="absolute left-1/2 top-0 z-10 h-3.5 w-16 -translate-x-1/2 -translate-y-1/2 bg-royal" />
            <span className="block bg-surface p-2.5 shadow-[8px_10px_0_var(--color-mist)] transition-[box-shadow] duration-300 group-hover:shadow-[14px_18px_0_var(--color-mist)] md:p-3.5">
              <SafeImage {...posterOf(item)} alt="" className="w-full !bg-surface" imgClassName="object-contain" style={{ aspectRatio: item.ratio }} />
            </span>
          </motion.button>
          <h3 className="mt-5 text-lg font-bold leading-snug md:text-xl">{item.title}</h3>
        </li>
      ))}
    </motion.ul>
  )
}

export default function Pinboard({ cat, onOpen }) {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 1024px)')
  const { scrollYProgress, scrollY } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const swing = useSpring(useTransform(useVelocity(scrollY), [-2600, 0, 2600], reduce ? [0, 0, 0] : [-3.2, 0, 3.2]), { stiffness: 60, damping: 4 })
  const cols = wide ? 3 : 2
  const shifts = reduce ? [[0, 0], [0, 0], [0, 0]] : wide ? [[40, -60], [170, -190], [90, -110]] : [[20, -40], [110, -110]]
  const items = cat.items.map((item, i) => ({ item, i }))

  return (
    <section id={`works-${cat.id}`} className="overflow-x-clip bg-canvas py-20 md:py-28">
      <div className="wrap">
        <SectionHeading title={t(`works.${cat.id}`)} />
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-body">{cat.text}</p>
        <div ref={ref} className="mt-14 grid grid-cols-2 items-start gap-x-5 md:gap-x-[4.5vw] lg:grid-cols-3">
          {Array.from({ length: cols }, (_, c) => <Column key={`${cols}-${c}`} items={items.filter((_, i) => i % cols === c)} p={scrollYProgress} swing={swing} shift={shifts[c]} onOpen={onOpen} />)}
        </div>
      </div>
    </section>
  )
}
