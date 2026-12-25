import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import Heavy from '../components/ui/Heavy'
import Link from '../components/ui/Link'
import SafeImage from '../components/ui/SafeImage'
import DetailDialog from '../components/DetailDialog'
import useCanvas from '../hooks/useCanvas'
import useMedia from '../hooks/useMedia'
import useScrollFrame from '../hooks/useScrollFrame'
import { draw, seen } from '../components/hki/sheet'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

const headCls = 'text-[clamp(2.3rem,4.3vw,4.3rem)] leading-[0.98] tracking-[-0.03em]'
const btnCls = 'btn press bg-ink text-paper hover:bg-surface hover:text-ink'
const CUT = 0.47 // the share of the scroll that belongs to the certificate; the rest walks along the wall

function useScan(onReady) {
  const img = useRef(null)
  const fn = useRef(onReady)
  fn.current = onReady
  useEffect(() => {
    const el = new Image()
    el.src = images['hki-reclaim']
    el.decode().then(() => { img.current = el; fn.current() }).catch(() => {})
  }, [])
  return img
}

function Facts({ facts, count }) {
  return (
    <dl className="border-b-2 border-surface/40">
      {facts.map((f, i) => (
        <div key={f.label} className="grid grid-cols-[minmax(0,10.5rem)_1fr] gap-x-5 border-t-2 border-surface/40 py-2.5 leading-snug">
          <dt>{f.label}</dt>
          <dd className="font-bold transition-[clip-path,transform] duration-700 ease-emph" style={i < count ? { clipPath: 'inset(-10% 0 -10% 0)' } : { clipPath: 'inset(-10% 100% -10% 0)', transform: 'translateX(-14px)' }}>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

// One photo print on two straps. The whole print swings from the bar; its caption stays put.
function Print({ item: a, swing, weight, onOpen, onFocus }) {
  const { t } = useLang()
  const rotate = useTransform(swing, (r) => r * weight)
  const [tall, strap] = a.size
  return (
    <button type="button" onClick={onOpen} onFocus={onFocus} aria-label={t('detail.viewOf', { title: `${a.mark}, ${a.at}` })} className="group block shrink-0 text-left" style={{ width: `calc(var(--s) * ${(tall * a.ratio).toFixed(1)})` }}>
      <motion.span className="relative block origin-top" style={{ rotate, paddingTop: `calc(var(--s) * ${strap})` }}>
        {[16, 78].map((x) => <span key={x} aria-hidden="true" className="absolute top-0 w-2.5 bg-ink" style={{ left: `${x}%`, height: `calc(var(--s) * ${strap} + 1.4rem)` }} />)}
        <span className="block bg-surface p-2 shadow-[10px_14px_0_rgb(70_14_0/0.22)] md:p-2.5" style={{ height: `calc(var(--s) * ${tall})` }}>
          <SafeImage src={images[a.image]} alt="" className="h-full w-full" />
        </span>
      </motion.span>
      <span className="mt-6 block text-[clamp(2rem,3.5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] decoration-4 underline-offset-8 group-hover:underline group-active:underline md:mt-8">{a.mark}</span>
      <span className="mt-2 block max-w-[17rem] text-lg leading-snug">{a.at}<br />{a.level}</span>
    </button>
  )
}
const WEIGHTS = [1, 0.6, 1.3, 0.8, 1.15, 0.7, 0.95]

// Desktop: one pinned shot. The certificate comes off its roll, the camera steps back, then walks
// sideways along the same bar past the award photos.
function Wall({ onOpen }) {
  const { t, c: { hki, wall } } = useLang()
  const wrap = useRef(null), cv = useRef(null), track = useRef(null)
  const last = useRef(0)
  const [count, setCount] = useState(0)
  const x = useMotionValue(0)
  const swing = useSpring(useTransform(useVelocity(x), [-2600, 0, 2600], [11, 0, -11]), { stiffness: 46, damping: 3.4 })
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start 0.75', 'start 0'] })

  const paint = (p) => {
    const { ctx, w, h } = box.current
    if (!ctx) return
    last.current = p
    const cert = Math.min(1, p / CUT)
    x.set(-(track.current.scrollWidth - w) * Math.max(0, (p - CUT) / (1 - CUT)))
    draw(ctx, w, h, cert, scan.current, { pan: x.get(), top: h * 0.115 })
    setCount(seen(cert))
  }
  const box = useCanvas(cv, () => paint(last.current))
  const scan = useScan(() => paint(last.current))
  useScrollFrame(wrap, paint, { follow: 7, idle: false })

  // tabbing to a photo walks the camera to it
  const goTo = (e) => {
    if (!e.currentTarget.matches(':focus-visible')) return
    const w = box.current.w, run = track.current.scrollWidth - w
    const left = e.currentTarget.getBoundingClientRect().left - x.get()
    const p = CUT + (1 - CUT) * Math.min(1, Math.max(0, (left - w * 0.3) / run))
    const el = wrap.current
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + p * (el.offsetHeight - window.innerHeight), behavior: 'instant' })
  }

  return (
    <div ref={wrap} className="h-[470vh]">
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-clip [--s:1.1svh]">
        <canvas ref={cv} role="img" aria-label={hki.alt} className="absolute inset-0 h-full w-full" />
        <motion.div ref={track} className="relative flex h-full w-max items-start" style={{ x }}>
          <div className="w-screen shrink-0">
            <div className="wrap">
              <div className="w-[36vw] max-w-[34rem] pt-[calc(11.5svh+2.2rem)]">
                <Heavy text={hki.title} progress={scrollYProgress} className={headCls} />
                <p className="mb-6 mt-5 leading-relaxed">{hki.text}</p>
                <Facts facts={hki.facts} count={count} />
                <button type="button" onClick={() => onOpen('hki')} className={`${btnCls} mt-6`}>{t('hki.open')}</button>
                <p className="mt-3 text-[0.95rem]">{hki.note}</p>
              </div>
            </div>
          </div>
          <div className="w-[27vw] shrink-0 pr-12 pt-[calc(11.5svh+2.2rem)]">
            <h3 className={`${headCls} font-extrabold`}>{t('hki.wall')}</h3>
            <Link to="/kuliah#honors" className="textlink press mt-4 hover:text-ink">{t('hki.all')}</Link>
          </div>
          <ul className="flex shrink-0 items-start gap-[4.5vw] pr-[7vw] pt-[11.5svh]">
            {wall.map((a, i) => <li key={a.id}><Print item={a} swing={swing} weight={WEIGHTS[i]} onOpen={() => onOpen(a.id)} onFocus={goTo} /></li>)}
          </ul>
        </motion.div>
      </div>
    </div>
  )
}

// Phones and tablets: the same sheet fills the screen with one fact at a time under it, then the wall
// becomes a row to swipe. Without motion it is a picture and a list.
function Tall({ onOpen, still }) {
  const { t, c: { hki, wall } } = useLang()
  const wrap = useRef(null), cv = useRef(null), rail = useRef(null)
  const last = useRef(0)
  const [count, setCount] = useState(still ? hki.facts.length : 0)
  const { scrollX } = useScroll({ container: rail })
  const swing = useSpring(useTransform(useVelocity(scrollX), [-1800, 0, 1800], still ? [0, 0, 0] : [-11, 0, 11]), { stiffness: 46, damping: 3.4 })

  const paint = (p) => {
    const { ctx, w, h } = box.current
    if (!ctx) return
    last.current = p
    draw(ctx, w, h, p, scan.current, { tall: true, top: h * 0.27 })
    setCount(seen(p))
  }
  const box = useCanvas(cv, () => paint(last.current))
  const scan = useScan(() => paint(last.current))
  useScrollFrame(wrap, paint, { follow: 7, idle: false, enabled: !still })
  const fact = hki.facts[Math.max(0, count - 1)]

  return (
    <>
      {still ? (
        <div className="wrap grid gap-10 pt-24 md:grid-cols-2">
          <Heavy text={hki.title} className={headCls} />
          <SafeImage src={images['hki-reclaim']} alt={hki.alt} className="aspect-[1240/1754] max-w-md" />
        </div>
      ) : (
        <div ref={wrap} className="h-[330vh]">
          <div className="sticky top-0 h-svh min-h-[34rem] overflow-clip">
            <canvas ref={cv} role="img" aria-label={hki.alt} className="absolute inset-0 h-full w-full" />
            <div className="wrap relative pt-[max(4.6rem,9.5svh)]"><Heavy text={hki.title} offset={['start 0.95', 'start 0.2']} className={headCls} /></div>
            <p aria-hidden="true" className="absolute inset-x-0 bottom-0 min-h-[17svh] bg-royal px-5 pb-6 pt-4 md:px-10">
              {count > 0 && <span key={count} className="wipe-text block"><span className="block">{fact.label}</span><span className="block text-[1.7rem] font-extrabold leading-tight tracking-[-0.02em]">{fact.value}</span></span>}
            </p>
          </div>
        </div>
      )}
      <div className="wrap pt-8">
        <p className="mb-6 max-w-[36rem] text-lg leading-relaxed">{hki.text}</p>
        <div className="max-w-[36rem]"><Facts facts={hki.facts} count={hki.facts.length} /></div>
        <button type="button" onClick={() => onOpen('hki')} className={`${btnCls} mt-6 max-sm:w-full`}>{t('hki.open')}</button>
        <p className="mt-3 text-[0.95rem]">{hki.note}</p>
        <h3 className={`${headCls} mt-20 max-w-[10ch] font-extrabold`}>{t('hki.wall')}</h3>
        <Link to="/kuliah#honors" className="textlink press mt-2 hover:text-ink">{t('hki.all')}</Link>
      </div>
      <div aria-hidden="true" className="mt-6 h-[14px] bg-ink" />
      <ul ref={rail} aria-label={t('hki.rail')} className="scrollbar-none flex snap-x snap-proximity scroll-px-5 items-start gap-8 overflow-x-auto px-5 pb-20 [--s:min(0.92svh,1.7vw)] max-md:[--s:min(0.86svh,1.95vw)]">
        {wall.map((a, i) => <li key={a.id} className="shrink-0 snap-start"><Print item={a} swing={swing} weight={WEIGHTS[i]} onOpen={() => onOpen(a.id)} /></li>)}
      </ul>
    </>
  )
}

export default function Records() {
  const { t, c: { hki, wall, awards, featuredAward, awardDetail } } = useLang()
  const wide = useMedia('(min-width: 1024px)')
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(null)
  const award = open && (open === 'hki' ? { title: hki.title, sub: t('hki.wall') } : [...awards, featuredAward].find((a) => a.id === open))
  return (
    <section id="hki" className="on-ember relative bg-royal text-surface">
      {wide && !reduce ? <Wall onOpen={setOpen} /> : <Tall key={String(reduce)} onOpen={setOpen} still={!!reduce} />}
      {open && (
        <DetailDialog
          title={award.title}
          subtitle={open === 'hki' ? hki.facts[3].label + ' ' + hki.facts[3].value : `${award.sub}. ${wall.find((w) => w.id === open).level}`}
          detail={open === 'hki' ? hki.detail : awardDetail[open]}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}
