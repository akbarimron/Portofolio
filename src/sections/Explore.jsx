import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Link from '../components/ui/Link'
import SafeImage from '../components/ui/SafeImage'
import useCanvas from '../hooks/useCanvas'
import useClips from '../hooks/useClips'
import useScrollFrame from '../hooks/useScrollFrame'
import { caption, draw, onScreen } from '../components/works/words'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

// The works behind the letters, in the order the camera meets them. Those with a `clip` are running videos.
const PICS = [
  { image: 'cin-arm', crop: [0, 0.03, 1, 0.92], at: [0.5, 0.4], clip: 'ibaf-expo' },
  { image: 'cin-montage', crop: [0, 0.03, 1, 0.92], at: [0.5, 0.35], clip: 'tari' },
  { image: 'story-asti', crop: [0, 0.08, 1, 0.76], at: [0.5, 0.5], clip: 'storytelling-2025' },
  { image: '3d-rumah-dekat', at: [0.5, 0.5], clip: '3d-rumah' },
  { image: '3d-pantai-malam', at: [0.5, 0.7] },
  { image: 'design-poster-calisthenics', crop: [0, 0.37, 1, 0.61], at: [0.5, 0.3] },
]
const ORDER = ['cinematic', 'motion', 'model3d', 'design']

// Plays the clips of the works on screen, fetches the next one, and holds all others. Every new video
// frame asks for one repaint, so nothing is drawn while nothing moves.
function useFilms(wrap, pics, repaint, enabled) {
  const show = useRef(() => {})
  const paint = useRef(repaint)
  paint.current = repaint
  useEffect(() => {
    if (!enabled) return undefined
    const size = window.innerWidth < 768 ? '' : 'big-'
    let seen = false, now = [0, 0], ask = 0
    const films = pics.current.map((pic) => {
      if (!pic.clip) return null
      const v = document.createElement('video')
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'
      let waiting = false
      const next = () => { waiting = true; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(frame); else requestAnimationFrame(frame) }
      const frame = () => {
        waiting = false
        if (v.paused) return
        if (v.readyState > 1) { pic.film = v; ask ||= requestAnimationFrame(() => { ask = 0; paint.current() }) }
        next()
      }
      v.addEventListener('playing', () => { if (!waiting) next() })
      return v
    })
    const update = () => films.forEach((v, i) => {
      if (!v) return
      if (seen && i <= now[1] + 1 && i >= now[0] && !v.src) v.src = `/images/clips/${size}${pics.current[i].clip}.mp4`
      if (seen && i >= now[0] && i <= now[1]) { if (v.paused) v.play().catch(() => {}) } else if (!v.paused) v.pause()
    })
    show.current = (p) => { const to = onScreen(p); if (to[0] !== now[0] || to[1] !== now[1]) { now = to; update() } }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; update() }, { rootMargin: '30% 0px' })
    io.observe(wrap.current)
    return () => {
      io.disconnect(); cancelAnimationFrame(ask); show.current = () => {}
      films.forEach((v, i) => { if (v) { v.pause(); v.removeAttribute('src'); v.load(); pics.current[i].film = null } })
    }
  }, [enabled]) // eslint-disable-line
  return show
}

export default function Explore() {
  const { t, lang, c: { creative } } = useLang()
  const reduce = useReducedMotion()
  const wrap = useRef(null), cv = useRef(null), last = useRef(0)
  const pics = useRef(PICS.map((p) => ({ ...p, img: null })))
  const [at, setAt] = useState(0)
  const cats = ORDER.map((id) => creative.find((c) => c.id === id))
  const words = lang === 'id' ? { wide: [['VIDEO'], ['MOTION'], ['3D'], ['DESAIN']], tall: [['VI', 'DEO'], ['MO', 'TI', 'ON'], ['3D'], ['DE', 'SA', 'IN']] } : { wide: [['VIDEO'], ['MOTION'], ['3D'], ['DESIGN']], tall: [['VI', 'DEO'], ['MO', 'TI', 'ON'], ['3D'], ['DE', 'SI', 'GN']] }

  const paint = (p) => {
    const { ctx, w, h } = box.current
    last.current = p
    if (ctx) draw(ctx, w, h, p, h > w ? words.tall : words.wide, pics.current)
    setAt(caption(p))
    films.current(p)
  }
  const box = useCanvas(cv, () => paint(last.current), { max: 1.5 })
  const films = useFilms(wrap, pics, () => paint(last.current), useClips())
  useScrollFrame(wrap, paint, { follow: 7, idle: false, enabled: !reduce })
  useEffect(() => { if (!reduce) paint(last.current) }, [lang]) // eslint-disable-line

  // the pictures are fetched one screen before they are needed
  useEffect(() => {
    if (reduce) return undefined
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      document.fonts?.load('800 100px "Outfit Variable"').then(() => paint(last.current)).catch(() => {})
      for (const p of pics.current) {
        const el = new Image()
        el.src = images[p.image]
        el.decode().then(() => { p.img = el; paint(last.current) }).catch(() => {})
      }
    }, { rootMargin: '100% 0px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [reduce]) // eslint-disable-line

  const label = (c) => (
    <>
      <p className="text-[clamp(1.5rem,2.2vw,2.1rem)] font-extrabold leading-tight tracking-[-0.02em]">{t(`works.${c.id}`)}</p>
      <p className="mt-1.5 leading-snug text-body max-md:hidden">{c.text}</p>
      <Link to={`/karya#works-${c.id}`} className="btn press mt-4 bg-royal text-surface hover:bg-ink max-md:mt-3 max-md:w-full">{t(`explore.${c.id}`)}</Link>
    </>
  )

  if (reduce) {
    return (
      <section id="explore" className="py-24">
        <h2 className="sr-only">{t('explore.title')}</h2>
        <ul className="wrap grid gap-x-8 gap-y-14 md:grid-cols-2">
          {cats.map((c, i) => <li key={c.id}><SafeImage src={images[[PICS[0], PICS[2], PICS[3], PICS[5]][i].image]} alt="" className="mb-5 aspect-video rounded-[6px]" />{label(c)}</li>)}
        </ul>
      </section>
    )
  }
  return (
    <section id="explore" ref={wrap} className="relative h-[380vh]">
      <h2 className="sr-only">{t('explore.title')}</h2>
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-clip">
        <canvas ref={cv} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <ul>
          {cats.map((c, i) => (
            <li key={c.id} inert={i !== at} className="absolute bottom-[max(1rem,3svh)] left-[max(1.25rem,5vw)] w-[25rem] rounded-[4px] bg-canvas p-5 transition-[clip-path,transform] duration-500 ease-emph max-md:inset-x-4 max-md:bottom-4 max-md:w-auto max-md:p-4" style={i === at ? { clipPath: 'inset(0 0 0 0)' } : { clipPath: i < at ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', transform: `translateY(${i < at ? -24 : 24}px)`, pointerEvents: 'none' }}>
              {label(c)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
