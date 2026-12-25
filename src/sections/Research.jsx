import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import SafeImage from '../components/ui/SafeImage'
import Reveal from '../components/ui/Reveal'
import ProjectDialog from '../components/ProjectDialog'
import { useLang } from '../i18n/context'
import { images } from '../data/images'

// Prints dealt out of one pile: [left, top, width] in % of the table, tilt in degrees.
const TABLE = [[0, 2, 57, -5], [45, 13, 55, 4], [3, 52, 50, 3.5], [48, 60, 49, -6]]

function Dealt({ shot, p, i }) {
  const [x, y, w, r] = TABLE[i]
  const a = i * 0.13, b = 0.55 + i * 0.13
  const left = useTransform(p, [a, b], ['24%', `${x}%`]), top = useTransform(p, [a, b], ['28%', `${y}%`])
  const rotate = useTransform(p, [a, b], [i % 2 ? -26 : 24, r]), scale = useTransform(p, [a, b], [0.8, 1])
  return (
    <motion.span className="absolute block bg-surface p-2 shadow-[7px_9px_0_var(--color-mist)] md:p-2.5" style={{ left, top, width: `${w}%`, rotate, scale, zIndex: 4 - i }}>
      <SafeImage src={images[shot.image]} alt="" className="aspect-[3/2]" />
    </motion.span>
  )
}

function Table({ item, onOpen }) {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'center 0.5'] })
  const spring = useSpring(scrollYProgress, { stiffness: 120, damping: 17 })
  const done = useTransform(scrollYProgress, () => 1)
  return (
    <button ref={ref} type="button" onClick={onOpen} aria-label={t('project.openPhotos', { title: item.title, n: item.shots.length })} className="relative block aspect-[6/5] w-full">
      {item.shots.slice(0, 4).map((s, i) => <Dealt key={s.image} shot={s} p={reduce ? done : spring} i={i} />)}
    </button>
  )
}

// The screens of one system, lifted off each other like an exploded drawing.
function Exploded({ item, shots, onOpen }) {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.25'] })
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 20 })
  const turn = useTransform(p, (v) => (reduce ? 'rotateX(50deg) rotateZ(-30deg)' : `rotateX(${(58 - v * 12).toFixed(2)}deg) rotateZ(${(-44 + v * 20).toFixed(2)}deg)`))
  const lift = useTransform(p, (v) => (reduce ? 1 : Math.min(1, Math.max(0, (v - 0.12) / 0.6))))
  return (
    <button ref={ref} type="button" onClick={onOpen} aria-label={t('project.openPhotos', { title: item.title, n: item.shots.length })} className="relative block aspect-[7/6] w-full [perspective:1900px]">
      <motion.span className="absolute inset-x-[9%] top-[34%] block aspect-[2/1] [transform-style:preserve-3d]" style={{ transform: turn }}>
        {shots.map((s, i) => <Sheet key={s} image={s} i={i} n={shots.length} lift={lift} />)}
      </motion.span>
    </button>
  )
}
function Sheet({ image, i, n, lift }) {
  const transform = useTransform(lift, (v) => `translateZ(${((i - (n - 1) / 2) * (8 + v * 118)).toFixed(1)}px)`)
  return (
    <motion.span className="absolute inset-0 block border-[3px] border-ink bg-surface" style={{ transform }}>
      <SafeImage src={images[image]} alt="" className="h-full w-full" imgClassName="object-top" />
    </motion.span>
  )
}

function Text({ item, onOpen }) {
  const { t } = useLang()
  return (
    <div>
      <p className="text-lg text-body">{[item.role, item.period].filter(Boolean).join('. ')}</p>
      <h3 className="mt-2 text-[clamp(1.9rem,3.6vw,3.6rem)] font-extrabold leading-[1] tracking-[-0.03em]">{item.title}</h3>
      <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-body">{item.text}</p>
      <p className="mt-4 max-w-[34rem] leading-relaxed"><span className="font-bold">{t('project.tech')}: </span>{Object.values(item.stackGroups).flat().join(', ')}</p>
      <button type="button" onClick={onOpen} className="btn press mt-6 bg-ink text-paper hover:bg-royal max-sm:w-full">{t('project.viewPhotos', { n: item.shots.length })}</button>
    </div>
  )
}

// Research done together with lecturers. The confidential one is deliberately
// kept to two lines: it is unpublished and not yet patented.
export default function Research() {
  const { t, c: { research } } = useLang()
  const [open, setOpen] = useState(null)
  const [water, web] = research.filter((r) => !r.confidential)
  const secret = research.filter((r) => r.confidential)

  return (
    <section id="research" className="overflow-x-clip bg-surface py-20 md:py-28">
      <div className="wrap">
        <SectionHeading title={t('research.title')} />
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-body">{t('research.intro')}</p>

        <article className="mt-16 grid items-center gap-x-[6vw] gap-y-12 lg:grid-cols-[1fr_1.25fr]">
          <Text item={water} onOpen={() => setOpen(water)} />
          <Table item={water} onOpen={() => setOpen(water)} />
        </article>

        <article className="mt-24 grid items-center gap-x-[5vw] gap-y-6 lg:mt-28 lg:grid-cols-[1.3fr_1fr]">
          <div className="max-lg:order-2"><Exploded item={web} shots={['dppm-grup-riset', 'dppm-penelitian', 'litabmas-config', 'litabmas-dashboard']} onOpen={() => setOpen(web)} /></div>
          <Text item={web} onOpen={() => setOpen(web)} />
        </article>

        {secret.map((r) => (
          <Reveal as="article" kind="drop" key={r.id} className="mt-20 grid gap-x-10 gap-y-4 bg-ink p-7 text-paper md:grid-cols-[1fr_1fr] md:items-end md:p-12">
            <h3 className="text-[clamp(1.9rem,3.6vw,3.6rem)] font-extrabold leading-[1] tracking-[-0.03em]">{r.title}</h3>
            <p className="text-lg leading-relaxed">{r.role}. {r.text}</p>
          </Reveal>
        ))}
      </div>
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
