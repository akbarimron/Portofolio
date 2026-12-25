import { useRef } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import SectionHeading from '../../components/ui/SectionHeading'
import WorkPicture from '../../components/WorkPicture'
import { useLang } from '../../i18n/context'

// One render lying face up on the floor. It stands up as it comes near, a little too fast, and settles.
function Pop({ item, onOpen, late }) {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const live = useInView(ref, { margin: '-34% 0px -34% 0px' }) // only the row in the middle of the screen moves
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${late ? 0.98 : 1.04}`, `start ${late ? 0.42 : 0.52}`] })
  const s = useSpring(scrollYProgress, { stiffness: 130, damping: 12 })
  const rotateX = useTransform(s, [0, 1], reduce ? [0, 0] : [87, 0], { clamp: false })
  const shade = useTransform(s, [0, 1], reduce ? [0.18, 0.18] : [1, 0.18])

  return (
    <li ref={ref} className={late ? 'md:mt-24' : ''}>
      <div className="relative [perspective-origin:50%_-30%] [perspective:1100px]">
        <motion.span aria-hidden="true" className="absolute inset-x-[2%] bottom-0 block h-1/2 origin-bottom bg-ink/20 [clip-path:polygon(14%_0,86%_0,100%_100%,0_100%)]" style={{ scaleY: shade }} />
        <motion.button type="button" onClick={onOpen} aria-label={t('work.play', { title: item.title })} className="group relative block w-full origin-bottom overflow-hidden rounded-[4px] bg-ink-deep will-change-transform" style={{ rotateX }}>
          <WorkPicture item={item} live={live} className="aspect-video w-full" imgClassName="!transition-transform duration-700 ease-emph group-hover:scale-[1.05]" />
        </motion.button>
      </div>
      <h3 className="mt-5 max-w-[24ch] text-[clamp(1.45rem,2.3vw,2.2rem)] font-extrabold leading-[1.08] tracking-[-0.025em]">{item.title}</h3>
      {item.previews && <p className="mt-1.5 text-lg text-body">{t('work.renders', { n: item.previews.length })}</p>}
    </li>
  )
}

export default function PopUps({ cat, onOpen }) {
  const { t } = useLang()
  return (
    <section id={`works-${cat.id}`} className="bg-ice py-20 md:py-28">
      <div className="wrap">
        <SectionHeading title={t(`works.${cat.id}`)} className="max-w-[12ch]" />
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-body">{cat.text}</p>
        <ul className="mt-12 grid gap-x-[6vw] gap-y-14 md:grid-cols-2">
          {cat.items.map((it, i) => <Pop key={it.title} item={it} late={i % 2 === 1} onOpen={() => onOpen(i)} />)}
        </ul>
      </div>
    </section>
  )
}
