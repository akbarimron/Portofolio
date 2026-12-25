import { useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import SafeImage from '../../components/ui/SafeImage'
import SectionHeading from '../../components/ui/SectionHeading'
import WorkPicture from '../../components/WorkPicture'
import useCanvas from '../../hooks/useCanvas'
import useScrollFrame from '../../hooks/useScrollFrame'
import { posterOf } from '../../lib/poster'
import { useLang } from '../../i18n/context'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const HOLD = 0.34 // how long the playhead rests on a key, as a share of the way to the next one

const rest = (v, last) => {
  const i = Math.min(last, Math.floor(v)), s = clamp((v - i - HOLD) / (1 - HOLD))
  return Math.min(last, i + s * s * (3 - 2 * s))
}

// The path the works travel on, like a position track in After Effects. u = 0.5 is the middle of the stage.
// They come up from the right and leave over the top on a wide stage, or past the left edge on a phone,
// so nothing ever crosses the heading.
const path = (w, h) => (u) => {
  const s = u - 0.5
  return w > h
    ? [w * (0.63 + s + 0.9 * s * s), h * (0.47 + 1.2 * s - 2.2 * s * s)]
    : [w * (0.5 + s * 1.7), h * (0.46 + s * 0.42 + 0.5 * s * s)]
}

// Every work is a keyframe on one curve. The scroll is the playhead: it pulls the works along the path,
// and the one under it grows to full size.
export default function MotionPath({ cat, onOpen }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const wrap = useRef(null), cv = useRef(null), head = useRef(null)
  const cards = useRef([])
  const last = useRef(0)
  const [at, setAt] = useState(0)
  const seen = useInView(wrap)
  const n = cat.items.length

  const paint = (p) => {
    const { ctx, w, h } = box.current
    last.current = p
    if (!ctx) return
    const cam = rest(p * (n - 0.6), n - 1), pt = path(w, h), gap = w > h ? 0.235 : 0.3
    const uOf = (i) => 0.5 + (i - cam) * gap
    ctx.clearRect(0, 0, w, h)
    ctx.lineCap = 'round'
    const stroke = (a, b, color, width) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath()
      for (let k = 0; k <= 60; k++) { const [x, y] = pt(a + ((b - a) * k) / 60); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y) }
      ctx.stroke()
    }
    stroke(0.5, 1.15, '#1b1611', 3)
    stroke(-0.15, 0.5, '#d23c07', 7)
    for (let i = 0; i < n; i++) {
      const u = uOf(i), el = cards.current[i]
      if (u < -0.2 || u > 1.2) { el.style.visibility = 'hidden'; continue }
      const [x, y] = pt(u), [x2, y2] = pt(u + 0.01), d = Math.abs(i - cam)
      const k = 0.26 + 0.74 / (1 + d * d * 5.5)
      const tilt = Math.atan2(y2 - y, x2 - x) * (180 / Math.PI) * (w > h ? 1 : 0.35) * Math.min(1, d) * 0.55
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4)
      ctx.fillStyle = i <= cam ? '#d23c07' : '#1b1611'; ctx.fillRect(-9, -9, 18, 18); ctx.restore()
      el.style.visibility = 'visible'
      el.style.zIndex = String(40 - Math.round(d * 6))
      el.style.transform = `translate(${x.toFixed(1)}px, ${(y - (d > 0.6 ? 34 * Math.min(1, d) : 0)).toFixed(1)}px) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${k.toFixed(3)})`
    }
    if (head.current) head.current.style.transform = `translateX(calc(${cam.toFixed(4)} * 100%))`
    setAt(Math.round(cam))
  }
  const box = useCanvas(cv, () => paint(last.current))
  useScrollFrame(wrap, paint, { follow: 10, idle: false, enabled: !reduce })

  const goTo = (i) => {
    const el = wrap.current, run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + 0.12) / (n - 0.6)) * run, behavior: 'smooth' })
  }

  if (reduce) {
    return (
      <section id={`works-${cat.id}`} className="py-24">
        <div className="wrap">
          <SectionHeading title={t(`works.${cat.id}`)} />
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-body">{cat.text}</p>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {cat.items.map((it, i) => (
              <li key={it.title}>
                <button type="button" onClick={() => onOpen(i)} aria-label={t('work.play', { title: it.title })} className="block w-full overflow-hidden rounded-[4px]"><SafeImage {...posterOf(it)} alt="" className="aspect-video w-full" /></button>
                <h3 className="mt-3 text-xl font-bold leading-snug">{it.title}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  const item = cat.items[at]
  return (
    <section id={`works-${cat.id}`} ref={wrap} className="relative" style={{ height: `${100 + n * 32}vh` }}>
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-clip">
        <canvas ref={cv} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <div aria-hidden="true">
          {cat.items.map((it, i) => (
            <div key={it.title} ref={(el) => { cards.current[i] = el }} onClick={() => (i === at ? onOpen(i) : goTo(i))} className="absolute left-0 top-0 w-[min(46vw,96svh)] cursor-pointer overflow-hidden rounded-[4px] bg-ink-deep will-change-transform max-lg:w-[84vw] max-md:w-[88vw]">
              <WorkPicture item={it} live={seen && i === at} className="aspect-video w-full" />
            </div>
          ))}
        </div>
        <div className="wrap pointer-events-none relative z-50 pt-[max(4.8rem,11svh)]">
          <SectionHeading title={t(`works.${cat.id}`)} className="lg:!text-[clamp(2.4rem,4.4vw,4.6rem)]" />
          <p className="mt-4 max-w-[19rem] leading-relaxed text-body max-lg:hidden">{cat.text}</p>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-50 pb-[max(0.75rem,2svh)]">
          <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h3 key={at} className="wipe-text max-w-[30rem] text-[clamp(1.45rem,2.3vw,2.3rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">{item.title}</h3>
            <button type="button" onClick={() => onOpen(at)} aria-label={t('work.play', { title: item.title })} className="btn press bg-royal text-surface hover:bg-ink max-md:w-full">{t('work.playIt')}</button>
          </div>
          {/* the timeline: one key per work, and the playhead */}
          <div className="wrap mt-4">
            <div className="relative">
              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-ink" />
              <span aria-hidden="true" ref={head} className="absolute inset-y-0 left-0 grid place-items-center" style={{ width: `${100 / n}%` }}><span className="h-full w-[7px] bg-royal" /></span>
              <ol className="relative flex">
                {cat.items.map((it, i) => (
                  <li key={it.title} className="flex-1">
                    <button type="button" onClick={() => goTo(i)} aria-label={it.title} aria-current={i === at} className="grid h-11 w-full place-items-center"><span className={`block size-3.5 rotate-45 ${i <= at ? 'bg-royal' : 'bg-ink'}`} /></button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
