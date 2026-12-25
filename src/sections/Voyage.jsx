import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react'
import ErrorBoundary from '../components/ui/ErrorBoundary'
import ProjectDialog from '../components/ProjectDialog'
import SafeImage from '../components/ui/SafeImage'
import Link from '../components/ui/Link'
import useMedia from '../hooks/useMedia'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { useIntro } from '../lib/intro'
import { ease } from '../lib/motion'
import { T, smooth } from '../components/voyage/timing'

const Stage = lazy(() => import('../components/voyage/Stage'))
const TIP = [0.345, 0.075] // the index fingertip, as a fraction of the character picture
const DIP = [7, 5, 4, 20] // how far each object presses the arm down (px): the kettlebell is heavy
const TOUR = [3, 1, 2, 0] // order of the objects during the entrance, the ship stays

function hasWebGL() {
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch { return false }
}

// The name. Letters start hairline thin and put on weight while they rise from behind the edge.
// An invisible copy at full weight keeps the line from reflowing.
function Name({ on, still, load }) {
  return (
    <h1 className="flex justify-between whitespace-nowrap uppercase leading-[0.8] text-ink">
      <span className="sr-only">Muhamad Akbar Imron</span>
      {['Akbar', 'Imron'].map((w, k) => (
        <span key={w} aria-hidden="true" className="flex">
          {[...w].map((ch, i) => <Letter key={i} ch={ch} on={on} still={still} load={load} delay={0.45 + (k * 5 + i) * 0.045} />)}
        </span>
      ))}
    </h1>
  )
}

function Letter({ ch, on, still, load, delay }) {
  const own = useMotionValue(still ? 860 : 110)
  useEffect(() => {
    if (still || !on) return undefined
    const c = animate(own, 860, { duration: 1.2, ease, delay })
    return () => c.stop()
  }, [on, still, own, delay])
  const wght = useTransform([own, load], ([a, b]) => `"wght" ${Math.round(Math.min(a, b))}`)
  return (
    <span className="relative -mx-[0.022em] inline-block pb-[0.02em] [clip-path:inset(-12%_-20%_0_-20%)]">
      <span className="invisible" style={{ fontVariationSettings: '"wght" 860' }}>{ch}</span>
      <motion.span
        className="absolute inset-0 text-center"
        style={{ fontVariationSettings: wght }}
        initial={still ? false : { y: '104%' }}
        animate={{ y: on || still ? '0%' : '104%' }}
        transition={{ duration: 0.95, ease, delay }}
      >
        {ch}
      </motion.span>
    </span>
  )
}

function Actions({ profile, t }) {
  const links = Object.entries(profile.links).filter(([, href]) => href)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a href="#projects" className="press inline-flex min-h-12 items-center rounded-[4px] bg-royal px-6 font-semibold text-surface hover:bg-ink">{t('hero.projects')}</a>
        <a href="#contact" className="press inline-flex min-h-12 items-center font-semibold text-ink underline decoration-2 underline-offset-[6px] hover:text-royal">{t('hero.message')}</a>
      </div>
      <ul className="mt-2 hidden flex-wrap gap-x-5 md:flex">
        {links.map(([name, href]) => (
          <li key={name}><a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-[0.95rem] text-body hover:text-royal">{name}</a></li>
        ))}
      </ul>
    </div>
  )
}

// A paper sign on two straps. It swings in from the bar at the top edge and is pulled back up.
function Sign({ on, side, sign }) {
  const left = side === 'left'
  return (
    <motion.div
      aria-hidden="true"
      className={`absolute top-0 z-20 w-[min(23.5rem,calc(100vw-2.5rem))] max-md:inset-x-0 max-md:mx-auto ${left ? 'md:left-[max(2.5rem,7vw)]' : 'md:right-[max(2.5rem,7vw)]'}`}
      style={{ transformOrigin: '50% 0%' }}
      initial={false}
      animate={on ? 'in' : 'out'}
      variants={{
        in: { y: '0%', rotate: [left ? 9 : -9, left ? -5 : 5, left ? 2.6 : -2.6, left ? -1 : 1, 0], visibility: 'visible', transition: { y: { duration: 0.6, ease }, rotate: { duration: 2, times: [0, 0.28, 0.55, 0.8, 1], ease: 'easeInOut' }, visibility: { duration: 0 } } },
        out: { y: '-112%', rotate: left ? -5 : 5, transition: { duration: 0.38, ease: [0.5, 0, 1, 0.6] }, transitionEnd: { visibility: 'hidden' } },
      }}
    >
      <span className="absolute left-[14%] top-0 h-[calc(var(--strap)+1px)] w-[5px] bg-ink" />
      <span className="absolute right-[14%] top-0 h-[calc(var(--strap)+1px)] w-[5px] bg-ink" />
      <div className="mt-(--strap) bg-canvas px-6 pb-6 pt-5 md:px-7 md:pb-7 md:pt-6">
        <p className="text-[clamp(1.55rem,2.5vw,2.15rem)] font-bold leading-[1.05] tracking-tight">{sign.title}</p>
        <p className="mt-3 text-[1rem] leading-relaxed text-body md:text-[1.06rem]">{sign.text}</p>
        {sign.note && <p className="mt-3 font-semibold text-royal">{sign.note}</p>}
      </div>
    </motion.div>
  )
}

function Picker({ objects, pick, onPick, t }) {
  return (
    <div role="group" aria-label={t('hero.pick')} className="flex justify-between gap-x-3 sm:justify-start sm:gap-x-8 md:flex-col md:gap-0">
      {objects.map((o, i) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={pick === i}
          onClick={() => onPick(i)}
          className="press relative min-h-11 text-left text-[1.06rem] text-ink md:w-max md:text-[clamp(1.35rem,2.1vw,1.9rem)] md:leading-none"
        >
          <span className="invisible block" style={{ fontVariationSettings: '"wght" 800' }} aria-hidden="true">{o.label}</span>
          <span className={`absolute inset-0 flex items-center transition-[font-variation-settings,color] duration-300 ${pick === i ? 'text-royal' : 'hover:text-royal'}`} style={{ fontVariationSettings: `"wght" ${pick === i ? 800 : 330}` }}>{o.label}</span>
        </button>
      ))}
    </div>
  )
}

function Live({ onFail }) {
  const { t, c: { profile, voyage, projects } } = useLang()
  const intro = useIntro()
  const small = useMedia('(max-width: 767px)')
  const wrap = useRef(null), stage = useRef(null), photo = useRef(null), rest = useRef(null)
  const bar = useRef(null), foam = useRef(null), sea = useRef(null), flash = useRef(null)
  const [pick, setPick] = useState(-1)
  const [toured, setToured] = useState(false)
  const [active, setActive] = useState(true)
  const [heldReady, setHeldReady] = useState(false)
  const [worldReady, setWorldReady] = useState(false)
  const [view, setView] = useState('hero') // hero | id of the visible sign | stick | ''
  const [past, setPast] = useState(false) // the opening frame is fully under water
  const [dialog, setDialog] = useState(false)
  const started = intro.phase === 'off'
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  const mv = useMotionValue(0)
  const dip = useMotionValue(0)
  const length = small ? 580 : 660 // vh

  const api = useMemo(() => {
    const progress = { current: 0 }, edge = { current: 0 }, finger = { current: { x: 0, y: 0, len: 220 } }, base = { x: 0, y: 0 }
    const spin = { current: { angle: -0.35 } }, input = { current: { x: 0, y: 0 } }, aim = { x: 0, y: 0 }, pickRef = { current: -1 }
    return {
      progress, edge, finger, base, spin, input, aim, pick: pickRef, size: { h: 1, rest: 0 }, eye: { y: 9 },
      pose: {
        apply(o, p, time) { // on the finger it turns with the pointer, on the sea it rolls with the swell
          const land = smooth(0.03, 0.15, p)
          o.position.set(0, Math.sin(time * 0.9) * 0.16 * land, 0)
          o.rotation.set(Math.sin(time * 0.7) * 0.012 * land, spin.current.angle * (1 - land), Math.sin(time * 0.62 + 1) * 0.022 * land)
        },
      },
    }
  }, [])

  // one clock for the canvas and the page: the canvas calls this at the start of every frame
  const tick = useRef(null)
  tick.current = (dt) => {
    const to = scrollYProgress.get(), from = api.progress.current
    let p = from + (to - from) * (1 - Math.exp(-dt * 7.5))
    if (Math.abs(to - p) < 0.00004) p = to
    api.progress.current = p
    const e = smooth(...T.drop, p) * (1 - smooth(...T.drain, p)), H = api.size.h
    api.edge.current = e
    const k = 1 - Math.exp(-dt * 5), i = api.input.current
    i.x += (api.aim.x - i.x) * k; i.y += (api.aim.y - i.y) * k
    const s = api.spin.current; s.angle += (i.x * 0.55 - 0.3 - s.angle) * (1 - Math.exp(-dt * 3.2))
    api.finger.current.x = api.base.x; api.finger.current.y = api.base.y - (dip.get() * 2) / H
    // the sea rises until it meets the bar, then lifts it to the top edge of the screen
    const level = (1 - e) * H, y = `translate3d(0, ${level.toFixed(1)}px, 0)`
    if (bar.current) bar.current.style.transform = `translate3d(0, ${(p < 0.5 ? Math.min(level, api.size.rest) : level).toFixed(1)}px, 0)`
    if (foam.current) { foam.current.style.transform = y; foam.current.style.opacity = p < 0.5 && level > api.size.rest && e > 0 ? 1 : 0 }
    if (sea.current) sea.current.style.transform = y
    if (flash.current) flash.current.style.opacity = (p > 0.5 && p < 0.72 ? Math.max(0, 1 - Math.abs(api.eye.y) / 0.55) : 0).toFixed(3)
    mv.set(p)
  }
  api.tick = (dt) => tick.current(dt)

  // until the canvas runs, a plain loop drives the same clock
  useEffect(() => {
    if (!active || heldReady) return undefined
    let id, last = performance.now()
    const loop = (now) => { tick.current(Math.min(0.1, (now - last) / 1000)); last = now; id = requestAnimationFrame(loop) }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [active, heldReady])

  // where is the fingertip? read from layout, so transforms do not disturb it
  useEffect(() => {
    const measure = () => {
      const img = photo.current, box = stage.current
      if (!img || !box) return
      let x = 0, y = 0
      for (let el = img; el && el !== box; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop }
      const W = box.clientWidth, H = box.clientHeight
      api.size.h = H
      api.size.rest = rest.current.offsetTop + 7
      api.base.x = ((x + img.offsetWidth * (TIP[0] - 0.5)) / W) * 2 - 1 // the picture is centred with translate -50%
      api.base.y = 1 - ((y + img.offsetHeight * TIP[1]) / H) * 2
      api.finger.current.len = img.offsetHeight * (W < 768 ? 0.34 : 0.38)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage.current); ro.observe(photo.current); ro.observe(rest.current.parentElement)
    return () => ro.disconnect()
  }, [api])

  useEffect(() => {
    const io = new IntersectionObserver(([x]) => setActive(x.isIntersecting), { rootMargin: '10% 0px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined
    const move = (e) => { api.aim.x = (e.clientX / window.innerWidth) * 2 - 1; api.aim.y = (e.clientY / window.innerHeight) * 2 - 1 }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [api])

  const put = (i) => {
    api.pick.current = i
    api.spin.current.angle -= 2.5
    setPick(i)
    animate(dip, [dip.get(), DIP[i] * 1.6, DIP[i] * 0.7, DIP[i]], { duration: 0.75, ease: 'easeOut', times: [0, 0.3, 0.62, 1] })
  }

  // entrance: the objects drop on the finger one after another, the ship stays
  useEffect(() => {
    if (!started || !heldReady || toured) return undefined
    const ids = TOUR.map((o, n) => setTimeout(() => { put(o); if (n === TOUR.length - 1) setToured(true) }, 700 + n * 950))
    return () => ids.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, heldReady])

  const choose = (i) => { setToured(true); put(i) }

  useMotionValueEvent(mv, 'change', (p) => {
    const s = voyage.signs.find((x) => p >= x.at[0] && p <= x.at[1])
    setPast(p > 0.2)
    setView(s ? s.id : p < 0.05 ? 'hero' : p > 0.925 ? 'stick' : '')
  })

  const load = useTransform(mv, [0, 0.015, 0.065], [900, 900, 130]) // the name loses its weight as the water comes
  const slide = useTransform(mv, [0.03, 0.13], ['0%', '34%'])
  const anchor = (p) => ({ top: `calc(${(p * (length - 100)).toFixed(1)}vh + 6rem)` })
  const obj = voyage.objects[pick] ?? voyage.objects[0]
  const project = projects.find((x) => x.id === voyage.project)

  return (
    <section id="top" ref={wrap} aria-label={t('voyage.story')} className="relative" style={{ height: `${length}vh` }}>
      <span id="aragonica" className="absolute" style={anchor(0.185)} />
      <span id="stik" className="absolute" style={anchor(0.985)} />

      <div ref={stage} className="sticky top-0 h-lvh min-h-[560px] overflow-hidden bg-canvas [--strap:5.6rem] md:[--strap:min(24vh,13rem)]">
        {/* opening frame: the character stands behind the bar, the name lies under it */}
        <div inert={view !== 'hero'} className={`absolute inset-x-0 top-0 isolate ${past ? 'invisible' : ''} flex h-svh min-h-[560px] flex-col [--room:clamp(4.4rem,12svh,7rem)] md:[--room:clamp(6rem,15.5svh,9.5rem)]`}>
          <div className="relative mt-16 min-h-0 flex-1 overflow-hidden md:mt-[4.6rem]">
            <motion.div style={{ y: slide }} className="absolute inset-x-0 top-(--room) h-[calc((100%-var(--room))/0.63)]">
              <motion.div style={{ y: dip }} className="h-full">
                <motion.img
                  ref={photo}
                  src="/hero/akbar-3d.webp"
                  srcSet="/hero/akbar-3d-640.webp 640w, /hero/akbar-3d.webp 1024w"
                  sizes="(min-width: 768px) 75vh, 100vw"
                  width="1024"
                  height="1024"
                  alt={t('hero.photo', { name: 'Akbar', object: obj.label })}
                  fetchPriority="high"
                  className="absolute bottom-0 left-1/2 aspect-square h-full w-auto max-w-none -translate-x-1/2"
                  initial={{ y: '72%' }}
                  animate={{ y: started ? '0%' : '72%' }}
                  transition={{ duration: 1.05, ease, delay: 0.1 }}
                />
              </motion.div>
            </motion.div>
          </div>

          <div ref={rest} aria-hidden="true" className="h-[14px] shrink-0" />

          <div className="relative shrink-0 px-5 pb-5 md:static md:px-[2.4vw] md:pb-[3.4svh]">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={started ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.7, ease, delay: 0.95 }}
              className="mb-3 md:mb-0"
            >
              <div className="md:absolute md:left-[max(2.5rem,7vw)] md:top-[20svh]"><Picker objects={voyage.objects} pick={pick} onPick={choose} t={t} /></div>
              <p className="min-h-[2.9rem] text-[0.95rem] leading-snug text-body md:absolute md:right-[max(2.5rem,7vw)] md:top-[21.5svh] md:min-h-0 md:w-[min(16rem,22vw)] md:text-[1.12rem] md:leading-relaxed">
                {obj.text}{' '}
                <Link to={obj.to} className="inline-block font-semibold text-ink underline decoration-royal decoration-2 underline-offset-4 hover:text-royal">{t('hero.open')}</Link>
              </p>
            </motion.div>

            <div className="text-[13.05vw] md:mt-[2.2svh] md:text-[13.7vw]">
              <Name on={started} still={false} load={load} />
            </div>

            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={started ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.7, ease, delay: 1.1 }}
              className="mt-3 flex flex-col gap-3 md:mt-[2.4svh] md:flex-row md:items-end md:justify-between md:px-[0.4vw]"
            >
              <div>
                <p className="text-[1.02rem] font-semibold leading-snug md:max-w-[27rem] md:text-[1.2rem]">{profile.role}</p>
                <p className="mt-1 text-body max-md:hidden">{t('hero.edu')}</p>
              </div>
              <Actions profile={profile} t={t} />
            </motion.div>
          </div>
        </div>

        {/* shown under the canvas while the 3D sea is still loading */}
        {!worldReady && (
          <div ref={sea} aria-hidden="true" className="absolute inset-0 translate-y-full overflow-hidden bg-[#1577ad]">
            <img src={images['aragonica-laut']} alt="" loading="lazy" className="h-full w-full object-cover" />
            <p className="absolute inset-x-0 bottom-10 mx-auto w-max bg-canvas px-4 py-2 text-sm text-ink">{t('voyage.loading')}</p>
          </div>
        )}

        <ErrorBoundary fallback={<Gone onFail={onFail} />}>
          <Suspense fallback={null}>
            <Stage api={api} active={active} onHeld={() => setHeldReady(true)} onWorld={() => setWorldReady(true)} />
          </Suspense>
        </ErrorBoundary>

        <div ref={flash} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#d9f4f1] opacity-0" />
        <div ref={foam} aria-hidden="true" className="absolute inset-x-0 -top-[2px] h-[4px] bg-surface opacity-0" />
        <motion.div
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: started ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
          transition={{ duration: 0.9, ease }}
          className="pointer-events-none absolute inset-0 z-30"
        >
          <div ref={bar} aria-hidden="true" className="absolute inset-x-0 -top-[7px] h-[14px] bg-royal" />
        </motion.div>

        {voyage.signs.map((s) => <Sign key={s.id} sign={s} side={s.side} on={view === s.id} />)}

        {/* last frame: the controller on the workbench */}
        <motion.div
          initial={false}
          animate={view === 'stick' ? 'in' : 'out'}
          variants={{ in: { x: 0, opacity: 1, visibility: 'visible', transition: { duration: 0.65, ease } }, out: { x: -70, opacity: 0, transition: { duration: 0.25 }, transitionEnd: { visibility: 'hidden' } } }}
          className="absolute inset-x-5 bottom-[max(2rem,6svh)] z-20 md:inset-x-auto md:bottom-auto md:left-[max(2.5rem,7vw)] md:top-1/2 md:w-[min(30rem,38vw)] md:-translate-y-1/2"
        >
          <h2 className="text-[clamp(1.9rem,4.3vw,3.7rem)] font-bold leading-[0.98] tracking-tight">{voyage.stick.title}</h2>
          <p className="mt-3 max-w-[34rem] leading-relaxed text-body md:mt-5 md:text-lg">{voyage.stick.text}</p>
          <ul className="mt-4 hidden grid-cols-1 gap-1.5 font-semibold sm:grid md:mt-6">
            {voyage.stick.parts.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 md:mt-8">
            <a href={voyage.web} target="_blank" rel="noreferrer" className="press inline-flex min-h-12 items-center rounded-[4px] bg-royal px-6 font-semibold text-surface hover:bg-ink">{t('voyage.web')}</a>
            {project && <button type="button" onClick={() => setDialog(true)} className="press inline-flex min-h-12 items-center font-semibold underline decoration-2 underline-offset-[6px] hover:text-royal">{t('voyage.detail')}</button>}
          </div>
        </motion.div>

        <a
          href="#projects"
          tabIndex={view === 'hero' || view === 'stick' ? -1 : 0}
          className={`press absolute bottom-[calc(100lvh-100svh+1.25rem)] right-5 z-30 inline-flex min-h-11 items-center rounded-[4px] bg-ink px-4 text-sm font-semibold text-canvas transition-transform duration-300 hover:bg-royal md:right-10 ${view === 'hero' || view === 'stick' ? 'invisible translate-y-24' : ''}`}
        >
          {t('voyage.skip')}
        </a>
      </div>

      {/* the same story as plain text for screen readers */}
      <div className="sr-only">
        {voyage.signs.map((s) => <div key={s.id}><h2>{s.title}</h2><p>{s.text} {s.note}</p></div>)}
      </div>
      {dialog && project && <ProjectDialog project={project} onClose={() => setDialog(false)} />}
    </section>
  )
}

function Gone({ onFail }) {
  useEffect(() => { onFail() }, [onFail])
  return null
}

// No WebGL or reduced motion: the same story, still, in normal page flow.
function Still() {
  const { t, c: { profile, voyage, projects } } = useLang()
  const [dialog, setDialog] = useState(false)
  const load = useMotionValue(900)
  const project = projects.find((x) => x.id === voyage.project)
  return (
    <>
      <section id="top" className="relative overflow-hidden bg-canvas">
        <div className="wrap grid items-end gap-6 pt-28 md:grid-cols-[1fr_auto] md:pt-32">
          <div className="pb-12 md:pb-20">
            <div className="max-w-[44rem] text-[clamp(2.6rem,7.6vw,6.4rem)]"><Name on still load={load} /></div>
            <p className="mt-6 max-w-md text-xl font-semibold leading-snug">{profile.role}</p>
            <p className="mb-6 mt-1 text-body">{t('hero.edu')}</p>
            <Actions profile={profile} t={t} />
          </div>
          <img src="/hero/akbar-3d.webp" alt={t('hero.characterAlt', { name: 'Akbar' })} width="1024" height="1024" className="mx-auto h-auto w-[min(88vw,30rem)]" />
        </div>
        <div aria-hidden="true" className="h-[14px] bg-royal" />
      </section>
      <section id="aragonica" className="wrap py-16 md:py-24">
        <h2 className="text-[clamp(2.1rem,5.4vw,4.2rem)] font-bold leading-none tracking-tight">{voyage.signs[0].title}</h2>
        <p className="mt-3 font-semibold text-royal">{voyage.signs[0].note}</p>
        <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-6">
          {voyage.signs.map((s, i) => (
            <figure key={s.id} className={i === 0 ? 'md:col-span-6' : i % 3 === 1 ? 'md:col-span-4' : i % 3 === 2 ? 'md:col-span-2' : 'md:col-span-3'}>
              <SafeImage src={images[s.image]} alt={s.title} className="aspect-[16/9] rounded-[6px]" />
              <figcaption className="mt-3"><strong className="text-xl">{s.title}</strong><p className="mt-1 max-w-prose leading-relaxed text-body">{s.text}</p></figcaption>
            </figure>
          ))}
        </div>
        <div id="stik" className="mt-16 grid items-center gap-8 md:grid-cols-2">
          <SafeImage src={images[voyage.stick.image]} alt={voyage.stick.title} className="aspect-[4/3] rounded-[6px]" />
          <div>
            <h3 className="text-[clamp(1.8rem,3.6vw,3rem)] font-bold leading-none tracking-tight">{voyage.stick.title}</h3>
            <p className="mt-4 leading-relaxed text-body">{voyage.stick.text}</p>
            <ul className="mt-4 grid gap-1 font-semibold">{voyage.stick.parts.map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <a href={voyage.web} target="_blank" rel="noreferrer" className="press inline-flex min-h-12 items-center rounded-[4px] bg-royal px-6 font-semibold text-surface hover:bg-ink">{t('voyage.web')}</a>
              {project && <button type="button" onClick={() => setDialog(true)} className="press inline-flex min-h-12 items-center font-semibold underline decoration-2 underline-offset-[6px] hover:text-royal">{t('voyage.detail')}</button>}
            </div>
          </div>
        </div>
      </section>
      {dialog && project && <ProjectDialog project={project} onClose={() => setDialog(false)} />}
    </>
  )
}

export default function Voyage() {
  const reduce = useReducedMotion()
  const [gl, setGl] = useState(hasWebGL)
  return reduce || !gl ? <Still /> : <Live onFail={() => setGl(false)} />
}
