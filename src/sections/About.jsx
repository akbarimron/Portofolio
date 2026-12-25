import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import Heavy from '../components/ui/Heavy'
import Link from '../components/ui/Link'
import SafeImage from '../components/ui/SafeImage'
import { BendBar } from '../components/ui/Bar'
import SectionHeading from '../components/ui/SectionHeading'
import useMedia from '../hooks/useMedia'
import { useLang } from '../i18n/context'
import { images } from '../data/images'

// The portrait hangs from the bar on two straps. Scrolling pushes it like a pendulum, and it takes
// a moment to come to rest.
function Hanging({ children }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const push = useTransform(useVelocity(scrollY), [-2800, 0, 2800], [8, 0, -8])
  const rotate = useSpring(push, { stiffness: 42, damping: 3.2, mass: 1 })
  const bend = useTransform(rotate, (r) => 9 + Math.abs(r) * 0.7)
  return (
    <div className="relative lg:col-span-5">
      <div className="absolute left-1/2 top-0 w-[100vw] -translate-x-1/2 lg:left-auto lg:right-[-2rem] lg:w-[calc(100%+max(2.5rem,5vw)+max(0px,(100vw-1440px)/2)+2rem)] lg:translate-x-0">
        <BendBar bend={reduce ? undefined : bend} />
      </div>
      <motion.div className="relative mx-auto w-[74%] max-w-[25rem] pt-[2.4rem] lg:w-[88%] lg:max-w-none" style={reduce ? undefined : { rotate, transformOrigin: '50% 30px' }}>
        <span aria-hidden="true" className="absolute left-[12%] top-[1.9rem] h-24 w-3.5 bg-ink" /><span aria-hidden="true" className="absolute right-[12%] top-[1.9rem] h-24 w-3.5 bg-ink" />
        <div className="relative mt-20">{children}</div>
      </motion.div>
    </div>
  )
}

const TONES = [
  { face: '#d23c07', ring: '#ffffff', text: '#ffffff' },
  { face: '#1b1611', ring: '#fffaf3', text: '#fffaf3' },
  { face: '#e2d8c9', ring: '#1b1611', text: '#1b1611' },
  { face: '#1b1611', ring: '#e8a55c', text: '#fffaf3' },
]

// Four gym plates, each one opens its part of the site. They roll in along the floor and turn exactly
// as far as they travel, so the name arrives upright. Like on real plates, the rim carries the maker.
const PLATES = [
  { id: 'projects', to: '/#projects', size: 4.5 },
  { id: 'awards', to: '/kuliah#honors', size: 3.7 },
  { id: 'roles', to: '/kuliah#experience', size: 4 },
  { id: 'creative', to: '/karya', size: 5 },
]
const RIM = 'HIBAREIT · BANDUNG · HIBAREIT · BANDUNG · '
// the name fills the upper half of the ring: 118 of its 146 units, whatever its length
const fit = (name) => Math.min(40, 118 / (name.length * 0.56))

function Plate({ plate, i, p, tone }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 768px)')
  const ref = useRef(null)
  const x = useTransform(p, (v) => {
    const k = Math.min(1, Math.max(0, (v - i * 0.13) / 0.58)), left = (1 - k) ** 3
    return left * (wide ? window.innerWidth * 1.05 : (i % 2 ? -1 : 1) * window.innerWidth * 1.1)
  })
  const rotate = useTransform(x, (v) => (v / ((ref.current?.offsetWidth || 200) / 2)) * (180 / Math.PI))
  const name = t(`about.${plate.id}`)
  return (
    <li className="relative before:absolute before:-left-[100vw] before:bottom-[5.15rem] before:-z-10 before:h-1 before:w-[220vw] before:bg-ink md:before:bottom-[5.4rem]">
      <Link to={plate.to} className="group block" style={{ width: `calc(var(--u) * ${plate.size})` }}>
        <motion.span ref={ref} aria-hidden="true" className="block" style={reduce ? undefined : { x }}>
          <motion.svg viewBox="0 0 200 200" className="block w-full" style={reduce ? undefined : { rotate }}>
            <g className="origin-center transition-transform duration-500 ease-emph group-hover:rotate-[16deg]">
              <circle cx="100" cy="100" r="100" fill={tone.face} />
              <circle cx="100" cy="100" r="73" fill="none" stroke={tone.ring} strokeWidth="2.5" />
              <circle cx="100" cy="100" r="11" fill="var(--color-surface)" />
              <defs><path id={`rim-${plate.id}`} d="M100 19a81 81 0 0 1 0 162a81 81 0 0 1 0 -162" /></defs>
              <text fill={tone.text} fontSize="14" fontWeight="600"><textPath href={`#rim-${plate.id}`} textLength="500" lengthAdjust="spacing">{RIM}</textPath></text>
              <text x="100" y="80" textAnchor="middle" fill={tone.text} fontSize={fit(name)} fontWeight="800" letterSpacing="-0.8">{name}</text>
            </g>
          </motion.svg>
        </motion.span>
        <span className="mt-4 block h-[4.4rem] text-[1.02rem] leading-snug max-md:mt-3"><span className="sr-only">{name}: </span><span className="underline decoration-mist decoration-2 underline-offset-4 group-hover:decoration-royal">{t(`about.${plate.id}.of`)}</span></span>
      </Link>
    </li>
  )
}

function Plates() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'end 0.92'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  return (
    <div className="overflow-x-clip pb-14 pt-16 md:pb-20 md:pt-20">
      <ul ref={ref} className="wrap relative isolate flex flex-wrap items-end justify-between gap-x-4 gap-y-10 [--u:8.9vw] md:flex-nowrap md:gap-x-6 md:[--u:min(4.5vw,4.3rem)]">
        {PLATES.map((plate, i) => <Plate key={plate.id} plate={plate} i={i} p={p} tone={TONES[i]} />)}
      </ul>
    </div>
  )
}

export default function About() {
  const { t, c: { profile, philosophy, academic } } = useLang()

  return (
    <section id="about" className="bg-surface">
      <div className="overflow-x-clip">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-12">
          <Hanging>
            <SafeImage src={images.portrait} alt={t('about.portrait', { name: `${profile.first} ${profile.last}` })} className="aspect-[4/5] rounded-[6px]" imgClassName="object-[50%_34%]" />
          </Hanging>
          <div className="lg:col-span-7 lg:pt-28">
            <SectionHeading title={philosophy.quote} className="max-w-[12ch]" />
            <Heavy as="p" text={philosophy.paragraphs[0]} from={200} to={560} overlap={0.25} offset={['start 0.95', 'end 0.5']} className="mt-9 max-w-[36rem] text-[clamp(1.25rem,1.9vw,1.75rem)] leading-[1.38]" />
            <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-body">{philosophy.paragraphs[1]}</p>
            <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-body">{academic.current.gpa}, {academic.current.period.toLowerCase()}. <Link to="/kuliah" className="textlink press text-ink hover:text-royal">{t('about.college')}</Link></p>
          </div>
        </div>
      </div>
      <Plates />
    </section>
  )
}
