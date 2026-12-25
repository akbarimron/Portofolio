import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import { BendBar } from '../components/ui/Bar'
import { useLang } from '../i18n/context'

const wght = (v) => `"wght" ${Math.round(Math.min(900, Math.max(100, v)))}`

// The grade is the load on the bar: the heavier the type gets, the deeper the bar bends.
function Grade({ gpa }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [label, value] = gpa.split(' ')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.35'] })
  const p = useSpring(scrollYProgress, { stiffness: 150, damping: 11 })
  const settings = useTransform(p, (v) => wght(reduce ? 900 : 100 + v * 800))
  const bend = useTransform(p, (v) => (reduce ? 14 : v * 14))
  return (
    <p ref={ref} className="relative pb-[clamp(3rem,7vw,6.5rem)]">
      <span className="sr-only">{gpa}</span>
      <motion.span aria-hidden="true" className="relative z-10 flex items-end justify-center gap-[0.12em] text-[clamp(7.5rem,25vw,24rem)] leading-[0.72] tracking-[-0.05em]" style={{ y: bend }}>
        <motion.span style={{ fontVariationSettings: settings }}>{value}</motion.span>
        <span className="pb-3 text-[0.16em] font-bold leading-none tracking-normal">{label}</span>
      </motion.span>
      <BendBar bend={bend} className="-mt-[23px]" />
      {[0, 1].map((s) => <span key={s} aria-hidden="true" className={`absolute bottom-0 h-[clamp(4.2rem,8.2vw,7.6rem)] w-3.5 bg-ink ${s ? 'right-0' : 'left-0'}`} />)}
    </p>
  )
}

// One field of study. The line under your eyes is the heavy one.
function Focus({ f }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 1', 'end 0.12'] })
  const settings = useTransform(p, [0.05, 0.42, 0.62, 1], reduce ? [700, 700, 700, 700].map(wght) : [150, 850, 850, 250].map(wght))
  const x = useTransform(p, [0, 0.4], reduce ? ['0vw', '0vw'] : ['-4.6vw', '0vw'])
  const clipPath = useTransform(p, [0.14, 0.44], reduce ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'] : ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'])
  return (
    <li ref={ref} className="grid items-center gap-x-10 gap-y-2 border-t-2 border-ink py-7 md:grid-cols-[1.5fr_1fr] md:py-9">
      <motion.h3 className="text-[clamp(1.9rem,4.6vw,4.3rem)] leading-[1] tracking-[-0.035em]" style={{ fontVariationSettings: settings, x }}>{f.title}</motion.h3>
      <motion.p className="text-lg leading-snug text-body md:text-xl" style={{ clipPath }}>{f.text}</motion.p>
    </li>
  )
}

// The course list runs past in two lines, against each other, at the speed of the scroll.
function Courses({ title, items }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const a = useTransform(p, [0, 1], ['16%', '-62%']), b = useTransform(p, [0, 1], ['-58%', '14%'])
  const half = Math.ceil(items.length / 2)
  return (
    <div ref={ref} className="overflow-x-clip pb-20 pt-14 md:pb-28 md:pt-20">
      <h3 className="wrap mb-4 text-xl font-bold">{title}</h3>
      {[items.slice(0, half), items.slice(half)].map((row, r) => (
        <motion.ul key={r} className={`flex gap-x-[0.7em] text-[clamp(2.3rem,7.4vw,7rem)] leading-[1.12] tracking-[-0.035em] ${reduce ? 'wrap flex-wrap' : 'w-max whitespace-nowrap'}`} style={reduce ? undefined : { x: r ? b : a }}>
          {row.map((c, i) => <li key={c} className={(r + i) % 2 ? 'font-extralight' : 'font-extrabold'}>{c}</li>)}
        </motion.ul>
      ))}
    </div>
  )
}

export default function Academic() {
  const { t, c: { academic } } = useLang()
  const { current: u } = academic

  return (
    <section id="academic" className="bg-surface pt-20 md:pt-28">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <SectionHeading title={t('academic.title')} className="lg:!text-[clamp(2.8rem,5vw,5.2rem)]" />
            <p className="mt-7 text-2xl font-bold leading-tight tracking-[-0.015em]">{u.name}</p>
            <p className="mt-1.5 text-lg leading-snug text-body">{u.detail}. {u.period}.</p>
          </div>
          <div className="lg:col-span-7"><Grade gpa={u.gpa} /></div>
        </div>
        <ul className="mt-16 border-b-2 border-ink md:mt-24">
          {academic.focus.map((f) => <Focus key={f.title} f={f} />)}
        </ul>
      </div>
      <Courses title={t('academic.courses')} items={academic.courses} />
    </section>
  )
}
