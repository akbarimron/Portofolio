import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import SafeImage from '../../components/ui/SafeImage'
import WorkPicture from '../../components/WorkPicture'
import SectionHeading from '../../components/ui/SectionHeading'
import useMedia from '../../hooks/useMedia'
import useScrollFrame from '../../hooks/useScrollFrame'
import { posterOf } from '../../lib/poster'
import { useLang } from '../../i18n/context'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// Film stops on a frame, then the claw pulls the next one into the gate.
const gate = (v, last) => {
  const i = Math.min(last, Math.floor(v)), s = clamp((v - i - 0.45) / 0.55)
  return Math.min(last, i + s * s * (3 - 2 * s))
}
const HOLES = { backgroundImage: 'repeating-linear-gradient(90deg, var(--color-surface) 0 0.7rem, transparent 0.7rem 1.6rem)' }

// Desktop: a strip of film runs through a gate at the bottom, and the frame in the gate is thrown on the
// screen above it. Both are driven by the same scroll position.
function Projector({ cat, onOpen }) {
  const { t } = useLang()
  const wrap = useRef(null)
  const n = cat.items.length
  const cam = useMotionValue(0)
  const [at, setAt] = useState(0)
  const seen = useInView(wrap)
  const screen = useTransform(cam, (c) => `${-c * 100}%`)
  const strip = useTransform(cam, (c) => `calc(${(-c - 0.5).toFixed(4)} * var(--f))`)
  useScrollFrame(wrap, (p) => {
    const c = gate(p * (n - 0.45), n - 1)
    cam.set(c)
    setAt(Math.round(c))
  }, { follow: 10, idle: false })

  const goTo = (i, smooth = true) => {
    const el = wrap.current, run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + 0.2) / (n - 0.45)) * run, behavior: smooth ? 'smooth' : 'instant' })
  }
  const item = cat.items[at]

  return (
    <div ref={wrap} style={{ height: `${100 + n * 32}vh` }}>
      <div className="sticky top-0 flex h-svh min-h-[36rem] flex-col overflow-clip">
        <div className="wrap grid flex-1 grid-cols-12 gap-x-12 pt-[11svh]">
          <div className="col-span-4 flex flex-col">
            <SectionHeading title={t(`works.${cat.id}`)} className="!text-[clamp(2.4rem,4.4vw,4.6rem)]" />
            <p className="mt-4 leading-relaxed text-body">{cat.text}</p>
            <div className="mt-auto pb-7">
              <p className="tabular-nums text-body">{t('work.of', { i: at + 1, n: `${n}${cat.more ? '+' : ''}` })}</p>
              <h3 key={at} className="wipe-text mt-1 text-[clamp(1.5rem,2.3vw,2.3rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">{item.title}</h3>
              <button type="button" onClick={() => onOpen(at)} className="btn press mt-5 bg-royal text-surface hover:bg-ink">{t('work.playIt')}</button>
            </div>
          </div>
          <button type="button" onClick={() => onOpen(at)} aria-label={t('work.play', { title: item.title })} className="relative col-span-8 mb-7 block self-end overflow-hidden rounded-[4px] bg-ink-deep" style={{ aspectRatio: '16 / 9', maxHeight: '64svh' }}>
            <motion.span className="absolute inset-0 flex" style={{ x: screen }}>
              {cat.items.map((it, i) => <WorkPicture key={it.title} item={it} live={seen && i === at} className="h-full w-full shrink-0 border-x-4 border-ink-deep" />)}
            </motion.span>
          </button>
        </div>
        <div className="relative shrink-0 bg-ink py-2 [--f:calc(13.5svh*16/9)]">
          <span aria-hidden="true" className="block h-3 opacity-90" style={HOLES} />
          <motion.ul className="flex w-max py-2" style={{ x: strip, marginLeft: '50%' }}>
            {cat.items.map((it, i) => (
              <li key={it.title} className="h-[13.5svh] w-[var(--f)] shrink-0 px-1">
                <button type="button" onClick={() => goTo(i)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && goTo(i, false)} aria-label={it.title} aria-current={i === at} className="press block h-full w-full overflow-hidden rounded-[2px]">
                  <SafeImage src={posterOf(it).fallback ?? posterOf(it).src} alt="" className="h-full w-full" />
                </button>
              </li>
            ))}
          </motion.ul>
          <span aria-hidden="true" className="block h-3 opacity-90" style={HOLES} />
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-[calc(var(--f)+0.6rem)] -translate-x-1/2 border-[7px] border-royal" />
        </div>
      </div>
    </div>
  )
}

// Phones and tablets: the same films as a rail to swipe. Each card turns away the further it is from the middle.
function Swipe({ cat, onOpen, still }) {
  const { t } = useLang()
  const rail = useRef(null)
  const [at, setAt] = useState(0)
  const seen = useInView(rail, { amount: 0.6 })
  useEffect(() => {
    const el = rail.current
    if (still) return undefined
    let id = 0
    const turn = () => {
      id = 0
      const mid = el.scrollLeft + el.clientWidth / 2
      let near = 0, best = 2
      for (const [i, li] of [...el.children].entries()) {
        const d = clamp((li.offsetLeft + li.offsetWidth / 2 - mid) / el.clientWidth, -1, 1)
        if (Math.abs(d) < best) { best = Math.abs(d); near = i }
        // hinged on the side nearest the middle, so the next card always shows an edge to swipe
        const s = li.firstElementChild.style
        s.transformOrigin = d > 0 ? '0% 50%' : '100% 50%'
        s.transform = `perspective(900px) rotateY(${(d * 50).toFixed(2)}deg)`
      }
      setAt(near)
    }
    const ask = () => { id ||= requestAnimationFrame(turn) }
    turn()
    el.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => { cancelAnimationFrame(id); el.removeEventListener('scroll', ask); window.removeEventListener('resize', ask) }
  }, [still])

  return (
    <div className="py-16">
      <div className="wrap">
        <SectionHeading title={t(`works.${cat.id}`)} />
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-body">{cat.text}</p>
      </div>
      <ul ref={rail} aria-label={t(`works.${cat.id}`)} className="scrollbar-none relative mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[11vw] py-4 md:px-[22vw]">
        {cat.items.map((it, i) => (
          <li key={it.title} className="w-[78vw] shrink-0 snap-center md:w-[56vw]">
            <div>
              <button type="button" onClick={() => onOpen(i)} aria-label={t('work.play', { title: it.title })} className="press block w-full overflow-hidden rounded-[4px] border-b-[14px] border-royal bg-ink-deep">
                <WorkPicture item={it} live={seen && i === at} className="aspect-video w-full" />
              </button>
              <h3 className="mt-3 text-[1.45rem] font-extrabold leading-[1.1] tracking-[-0.02em]">{it.title}</h3>
              <p className="mt-1 tabular-nums text-body">{t('work.of', { i: i + 1, n: `${cat.items.length}${cat.more ? '+' : ''}` })}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Reel({ cat, onOpen }) {
  const wide = useMedia('(min-width: 1024px)')
  const reduce = useReducedMotion()
  return (
    <section id={`works-${cat.id}`} className="bg-surface">
      {wide && !reduce ? <Projector cat={cat} onOpen={onOpen} /> : <Swipe cat={cat} onOpen={onOpen} still={!!reduce} />}
    </section>
  )
}
