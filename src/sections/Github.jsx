import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import ProjectScreen from '../components/ProjectScreen'
import ProjectDialog from '../components/ProjectDialog'
import { ExternalIcon } from '../components/ui/Icons'
import useCanvas from '../hooks/useCanvas'
import useGithub from '../hooks/useGithub'
import useMedia from '../hooks/useMedia'
import useScrollFrame from '../hooks/useScrollFrame'
import { RAMP, build, draw } from '../components/github/calendar'
import { useLang } from '../i18n/context'

const PROFILE = 'https://github.com/akbarimron'
const locale = (lang) => (lang === 'id' ? 'id-ID' : 'en-GB')

function Calendar() {
  const { t, lang } = useLang()
  const reduce = useReducedMotion()
  const data = useGithub()
  const cal = useMemo(() => build(data), [data])
  const wrap = useRef(null), cv = useRef(null), count = useRef(null), month = useRef(null), peak = useRef(null)
  const now = useRef({ p: 0, speed: 0, tops: [], hover: -1 })
  const [tip, setTip] = useState(null)
  const [names, short] = useMemo(() => ['long', 'short'].map((month) => Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(2026, m, 1)).toLocaleDateString(locale(lang), { month, timeZone: 'UTC' }))), [lang])
  const day = (d) => d.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  const num = (n) => n.toLocaleString(locale(lang))

  const render = (p) => {
    const { ctx, w, h } = box.current, s = now.current
    if (!ctx) return
    const out = draw(ctx, w, h, p, cal, { hover: s.hover, speed: s.speed, months: short, tall: h > w, quiet: reduce })
    s.tops = out.tops
    // the counter runs with him: total, then the year from zero, then the total again
    const { run, down, up, z } = out.s
    const i = Math.min(cal.cells.length - 1, Math.max(0, Math.round(z * 7 + 3)))
    const running = down > 0.5 && up < 0.5 && !reduce
    count.current.textContent = num(running && run < 1 ? (run > 0 ? cal.sum[i] : 0) : cal.total)
    const m = cal.cells[i].date
    month.current.textContent = running ? `${names[m.getUTCMonth()]} ${m.getUTCFullYear()}` : t('github.year')
    const el = peak.current
    el.style.opacity = out.peak.on ? 1 : 0
    el.style.transform = `translate(${Math.min(w - 90, Math.max(90, out.peak.x)).toFixed(0)}px, ${out.peak.y.toFixed(0)}px) translate(-50%, calc(-100% - 10px))`
  }
  const box = useCanvas(cv, () => render(now.current.p))

  useScrollFrame(wrap, (p, dt) => {
    const s = now.current, v = Math.abs(p - s.p) / dt
    s.speed += ((v > 0.004 ? 1 : 0) - s.speed) * (1 - Math.exp(-dt * 7))
    if (Math.abs(p - s.p) > 0.0004 && s.hover >= 0) { s.hover = -1; setTip(null) }
    s.p = p
    render(p)
  }, { follow: 6, enabled: !reduce })
  useEffect(() => { render(now.current.p) })

  const pick = (e) => {
    const r = cv.current.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, s = now.current
    let best = null, dist = Infinity
    for (const c of s.tops) { const d = Math.hypot(c[1] - x, c[2] - y); if (d < dist && d < Math.max(14, c[3] * 0.75)) { dist = d; best = c } }
    const next = best ? best[0] : -1
    if (next === s.hover) return
    s.hover = next
    setTip(best ? { x: Math.min(r.width - 95, Math.max(95, best[1])), y: best[2], cell: cal.cells[best[0]] } : null)
    render(s.p)
  }

  return (
    <div ref={wrap} className={reduce ? '' : 'h-[400vh] max-lg:h-[350vh]'}>
      <div className={`sticky top-0 overflow-clip ${reduce ? 'h-[44rem]' : 'h-svh min-h-[34rem]'}`}>
        <canvas ref={cv} aria-hidden="true" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => { now.current.hover = -1; setTip(null); render(now.current.p) }} className="absolute inset-0 h-full w-full" />
        <div className="wrap pointer-events-none relative flex justify-between gap-8 pt-[max(4.6rem,9svh)] max-lg:flex-col max-lg:gap-3">
          <h2 className="sr-only">{t('github.title', { n: num(cal.total) })}</h2>
          <p aria-hidden="true" className="flex flex-wrap items-baseline gap-x-5 leading-none tracking-[-0.04em]">
            <span ref={count} className="text-[clamp(5rem,min(15vw,23svh),13rem)] font-extrabold tabular-nums leading-[0.82]">{num(cal.total)}</span>
            <span className="text-[clamp(1.4rem,3vw,2.6rem)] font-semibold tracking-[-0.02em]">{t('github.unit')}<br /><span ref={month} className="font-light">{t('github.year')}</span></span>
          </p>
          <div className="flex flex-col text-[0.95rem] text-body max-lg:flex-row max-lg:flex-wrap max-lg:items-center max-lg:gap-x-5 lg:items-end lg:pt-2 lg:text-right">
            <a href={PROFILE} target="_blank" rel="noreferrer" className="textlink press pointer-events-auto text-ink hover:text-royal">{t('github.open')} <ExternalIcon /></a>
            <p className="lg:mt-1">{t(data.live ? 'github.live' : 'github.taken', { date: day(new Date(`${data.taken}T00:00:00Z`)) })}</p>
            <div className="flex items-center gap-2 lg:mt-2" aria-hidden="true">
              {t('github.less')}
              <span className="flex gap-[3px]">{['#ebe6dd', ...RAMP].map((c) => <span key={c} className="size-4 rounded-[2px]" style={{ background: c }} />)}</span>
              {t('github.more')}
            </div>
          </div>
        </div>
        <p ref={peak} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-[4px] bg-ink px-3 py-1.5 text-center text-[0.95rem] leading-tight text-paper opacity-0 transition-opacity duration-300">
          <strong>{t('github.peak', { n: cal.peak.n })}</strong><br />{day(cal.peak.date)}
        </p>
        {tip && (
          <p role="status" className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-[4px] bg-ink px-3 py-1.5 text-center text-[0.95rem] leading-tight text-paper" style={{ transform: `translate(${tip.x}px, ${tip.y}px) translate(-50%, calc(-100% - 14px))` }}>
            <strong>{t(tip.cell.n ? 'github.cell' : 'github.none', { n: tip.cell.n })}</strong><br />{day(tip.cell.date)}
          </p>
        )}
      </div>
    </div>
  )
}

function Months() {
  const { t, lang } = useLang()
  const cal = build(useGithub())
  return (
    <details className="wrap group pb-6">
      <summary className="textlink press cursor-pointer list-none hover:text-royal">{t('github.table')}</summary>
      <table className="mt-3 w-full max-w-md text-left tabular-nums">
        <thead><tr className="border-b-2 border-ink"><th className="py-2 font-semibold">{t('github.month')}</th><th className="py-2 text-right font-semibold">{t('github.unit')}</th></tr></thead>
        <tbody>
          {cal.all.map((m) => (
            <tr key={`${m.y}-${m.m}`} className="border-b border-mist">
              <td className="py-2">{new Date(Date.UTC(m.y, m.m, 1)).toLocaleDateString(locale(lang), { month: 'long', year: 'numeric', timeZone: 'UTC' })}</td>
              <td className="py-2 text-right">{m.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

// The pinned repos as books on a shelf: one is open, and scrolling, pointing or tapping opens the next.
function Shelf({ onOpen }) {
  const { t, c: { repos, projects } } = useLang()
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 900px)')
  const ref = useRef(null)
  const [open, setOpen] = useState(0)
  const [seen, setSeen] = useState(false)
  const held = useRef(false)
  const items = repos.map((r) => ({ ...r, full: projects.find((p) => p.id === r.project) }))

  useEffect(() => {
    const el = ref.current
    let id = 0
    const step = () => {
      id = 0
      const r = el.getBoundingClientRect(), h = window.innerHeight
      setSeen(r.top < h * 0.85 && r.bottom > h * 0.15)
      if (r.top > h || r.bottom < 0) held.current = false
      if (held.current || reduce || !wide) return
      setOpen(Math.max(0, Math.min(items.length - 1, Math.floor(((h * 0.72 - r.top) / (h * 0.95)) * items.length))))
    }
    const queue = () => { if (!id) id = requestAnimationFrame(step) }
    step()
    window.addEventListener('scroll', queue, { passive: true })
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', queue) }
  }, [items.length, reduce, wide])

  const choose = (i) => { held.current = true; setOpen(i) }
  return (
    <div className="wrap pb-20 pt-6 md:pb-28">
      <SectionHeading title={t('github.pinned')} as="h3" className="!text-[clamp(2.2rem,5vw,4.4rem)]" />
      <ul ref={ref} className="mt-8 flex flex-col gap-1 min-[900px]:h-[min(72svh,38rem)] min-[900px]:flex-row min-[900px]:gap-1.5">
        {items.map((r, i) => {
          const on = i === open
          return (
            <li key={r.id} onPointerEnter={(e) => e.pointerType === 'mouse' && wide && choose(i)}
              className="relative flex min-w-0 flex-col overflow-hidden rounded-[6px] bg-ink text-paper transition-[flex-grow] duration-700 ease-emph min-[900px]:basis-0"
              style={wide ? { flexGrow: on ? 9 : 1 } : undefined}>
              <button type="button" aria-expanded={on} onClick={() => choose(i)}
                className={`press flex shrink-0 items-center text-left font-bold max-[899px]:min-h-14 max-[899px]:w-full max-[899px]:justify-between max-[899px]:px-4 max-[899px]:text-lg min-[900px]:absolute min-[900px]:inset-0 min-[900px]:z-10 min-[900px]:items-end min-[900px]:justify-center min-[900px]:pb-5 ${on ? 'min-[900px]:pointer-events-none min-[900px]:opacity-0' : 'hover:bg-royal'}`}>
                <span className="min-[900px]:rotate-180 min-[900px]:whitespace-nowrap min-[900px]:text-xl min-[900px]:[writing-mode:vertical-rl]">{r.name}</span>
                <span className="text-[0.95rem] font-normal min-[900px]:hidden">{r.lang}</span>
              </button>
              {(wide || on) && (
                <div inert={!on} className={`flex min-h-0 flex-1 flex-col transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'} min-[900px]:w-[max(34rem,56vw)]`}>
                  <ProjectScreen project={r.full ?? { id: r.id, image: r.images[0], shots: r.images.map((image) => ({ image })) }} live={on && seen && !reduce} className="min-h-0 w-full flex-1 max-[899px]:aspect-[16/10] max-[899px]:flex-none" />
                  <div className="grid gap-x-8 gap-y-3 p-5 min-[900px]:grid-cols-[1fr_auto] min-[900px]:items-end">
                    <div>
                      <p className="flex flex-wrap items-baseline gap-x-3 max-[899px]:hidden"><span className="text-3xl font-extrabold tracking-tight">{r.name}</span><span className="text-paper/80">{r.lang}</span></p>
                      <p className="mt-1.5 max-w-[34rem] leading-snug text-paper/90">{r.text}</p>
                    </div>
                    <div className="on-ember flex flex-wrap items-center gap-x-5">
                      <a href={r.repo} target="_blank" rel="noreferrer" className="textlink press">{t('github.repo')} <ExternalIcon /></a>
                      {r.live && <a href={r.live} target="_blank" rel="noreferrer" className="textlink press">{t('github.play')} <ExternalIcon /></a>}
                      {r.full && <button type="button" onClick={() => onOpen(r.full)} className="textlink press">{t('deck.detail')}</button>}
                    </div>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function Github() {
  const [open, setOpen] = useState(null)
  return (
    <section id="github" className="relative bg-surface">
      <Calendar />
      <Months />
      <Shelf onOpen={setOpen} />
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
