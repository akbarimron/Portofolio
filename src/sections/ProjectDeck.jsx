import { useEffect, useMemo, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import ProjectDialog from '../components/ProjectDialog'
import ProjectScreen from '../components/ProjectScreen'
import { ExternalIcon } from '../components/ui/Icons'
import useMedia from '../hooks/useMedia'
import useScrollFrame from '../hooks/useScrollFrame'
import { useLang } from '../i18n/context'

const NOTCH = 15 // vh of scroll per project: about one turn of a mouse wheel
const ANGLE = 34 // degrees between two screens on the drum
const FILTERS = ['all', 'apps', 'games']
const inFilter = { all: () => true, apps: (p) => p.kind !== 'game', games: (p) => p.kind === 'game' }

// between two projects the drum rests, turns, and rests again, so each one clicks into place
const detent = (x) => {
  const i = Math.floor(x), f = Math.min(1, Math.max(0, (x - i - 0.22) / 0.56))
  return i + f * f * f * (f * (f * 6 - 15) + 10)
}

function Filters({ filter, onFilter, t }) {
  return (
    <div role="group" aria-label={t('deck.filter')} className="flex flex-wrap gap-x-5">
      {FILTERS.map((f) => (
        <button key={f} type="button" aria-pressed={filter === f} onClick={() => onFilter(f)}
          className={`press min-h-11 border-b-4 text-[0.98rem] ${filter === f ? 'border-royal font-bold' : 'border-transparent hover:text-royal'}`}>
          {t(`deck.${f}`)}
        </button>
      ))}
    </div>
  )
}

function Links({ project: p, onOpen, t, small = false }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <button type="button" onClick={() => onOpen(p)} className={`press inline-flex items-center rounded-[4px] bg-royal font-semibold text-surface hover:bg-ink ${small ? 'min-h-10 px-4 text-[0.95rem]' : 'min-h-12 px-5'}`}>{t('deck.detail')}</button>
      {(p.links ?? []).slice(0, 2).map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="textlink text-[0.95rem] hover:text-royal">{l.label} <ExternalIcon /></a>
      ))}
    </div>
  )
}

// Wide screens: the section is pinned and the projects sit on a drum that turns with the scroll.
function Drum({ list, filter, onFilter, onOpen, t }) {
  const wrap = useRef(null), cards = useRef([]), shades = useRef([]), track = useRef(null)
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState(false)
  const n = list.length
  const now = useRef(0)

  useScrollFrame(wrap, (p) => {
    const pos = detent(p * (n - 1) * 0.9999)
    cards.current.forEach((el, i) => {
      if (!el || i >= n) return
      const d = i - pos, a = Math.abs(d)
      if (a > 2.3) { el.style.visibility = 'hidden'; return }
      el.style.visibility = 'visible'
      el.style.transform = `translate(-50%, -50%) translateZ(calc(var(--r) * -1)) rotateX(${(-d * ANGLE).toFixed(2)}deg) translateZ(var(--r))`
      el.style.zIndex = String(50 - Math.round(a * 10))
      shades.current[i].style.opacity = Math.min(0.86, a * 0.6).toFixed(3)
    })
    if (track.current) track.current.style.transform = `scaleY(${((pos + 1) / n).toFixed(4)})`
    const next = Math.round(pos)
    if (next !== now.current) { now.current = next; setActive(next) }
  }, { follow: 10, idle: false })

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-15% 0px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  const roll = (i, behavior = 'smooth') => {
    const el = wrap.current, run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (run * i) / Math.max(1, n - 1), behavior })
  }
  const pick = (f) => { onFilter(f); now.current = 0; setActive(0); requestAnimationFrame(() => roll(0, 'instant')) }
  const onKeys = (e) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const i = Math.min(n - 1, Math.max(0, active + d))
    roll(i, 'instant')
    e.currentTarget.querySelectorAll('[data-row]')[i]?.focus({ preventScroll: true })
  }

  return (
    <section id="projects" ref={wrap} className="relative" style={{ height: `${100 + (n - 1) * NOTCH}vh` }}>
      <div className="sticky top-0 h-svh min-h-[600px] overflow-clip">
        <div className="wrap grid h-full grid-cols-[minmax(20rem,5fr)_minmax(0,8fr)] gap-x-[4vw]">
          <div className="flex min-h-0 flex-col justify-center py-[4svh]">
            <SectionHeading title={t('deck.title')} className="!text-[clamp(2.4rem,min(6vw,10.5svh),5.4rem)]" />
            <div className="mt-[1.6svh]"><Filters filter={filter} onFilter={pick} t={t} /></div>
            <div className="relative mt-[1.4svh] pl-6">
              {/* the bar, upright: how far the drum has turned */}
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[14px] overflow-hidden bg-mist"><span ref={track} className="block h-full origin-top bg-royal" /></span>
              <ol onKeyDown={onKeys}>
                {list.map((p, i) => {
                  const on = i === active
                  return (
                    <li key={p.id}>
                      <button type="button" data-row onClick={() => roll(i)} aria-current={on ? 'true' : undefined}
                        className={`block w-full text-left leading-tight transition-[font-size,font-weight,padding] duration-300 ease-emph ${on ? 'pt-[0.8svh] text-[clamp(1.35rem,min(2.1vw,3.7svh),2rem)] font-extrabold tracking-tight' : 'py-[0.42svh] text-[clamp(0.85rem,min(1.1vw,1.95svh),1.05rem)] hover:text-royal'}`}>
                        {p.title}
                      </button>
                      {on && (
                        <div className="grow-in overflow-hidden">
                          <p className="mt-1.5 max-w-[30rem] text-[clamp(0.92rem,min(1.1vw,2.1svh),1.06rem)] leading-snug text-body">{p.short}</p>
                          <div className="mb-[1.2svh] mt-2.5"><Links project={p} onOpen={onOpen} t={t} small /></div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>

          <div className="relative -mr-[5vw] [--h:min(62svh,33vw)] [--r:calc(var(--h)*1.66)] [perspective:1500px]" aria-hidden="true">
            <div className="absolute inset-0 [transform-style:preserve-3d]">
              {list.map((p, i) => (
                <div key={p.id} ref={(el) => { cards.current[i] = el }} style={{ visibility: 'hidden' }}
                  className="absolute left-[47%] top-1/2 aspect-[16/10] h-(--h) will-change-transform [backface-visibility:hidden]">
                  <button type="button" tabIndex={-1} onClick={() => (i === active ? onOpen(p) : roll(i))} className="group block h-full w-full cursor-pointer overflow-hidden rounded-[6px] outline-2 -outline-offset-1 outline-ink/15">
                    <ProjectScreen project={p} live={seen && i === active} eager={i < 3} className="h-full w-full" />
                  </button>
                  <span ref={(el) => { shades.current[i] = el }} className="pointer-events-none absolute inset-0 rounded-[6px] bg-canvas" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Phones, tablets and reduced motion: the same screens side by side, swiped with the thumb.
function Rail({ list, filter, onFilter, onOpen, t, reduce }) {
  const rail = useRef(null)
  const [active, setActive] = useState(0)
  const seen = useInView(rail, { amount: 0.4 })

  useEffect(() => {
    const el = rail.current
    let id = 0
    const paint = () => {
      id = 0
      const mid = el.scrollLeft + el.clientWidth / 2
      let best = 0, dist = Infinity
      ;[...el.children].forEach((c, i) => {
        const off = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth
        if (Math.abs(off) < dist) { dist = Math.abs(off); best = i }
        const face = c.firstElementChild
        if (!reduce) face.style.transform = `perspective(900px) rotateY(${Math.max(-32, Math.min(32, -off * 26)).toFixed(1)}deg) scale(${(1 - Math.min(0.1, Math.abs(off) * 0.07)).toFixed(3)})`
      })
      setActive(best)
    }
    const queue = () => { if (!id) id = requestAnimationFrame(paint) }
    paint()
    el.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => { cancelAnimationFrame(id); el.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [list, reduce])

  const go = (i) => {
    const el = rail.current, c = el.children[Math.min(list.length - 1, Math.max(0, i))]
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'instant' : 'smooth' })
  }
  const pick = (f) => { onFilter(f); rail.current.scrollTo({ left: 0, behavior: 'instant' }) }
  const p = list[active] ?? list[0]

  return (
    <section id="projects" className="overflow-x-clip py-16 md:py-24">
      <div className="wrap">
        <SectionHeading title={t('deck.title')} />
        <div className="mt-4"><Filters filter={filter} onFilter={pick} t={t} /></div>
      </div>
      <ul ref={rail} className="scrollbar-none mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[9vw] py-3 md:gap-6 md:px-[18vw]">
        {list.map((x, i) => (
          <li key={x.id} className="w-[82vw] shrink-0 snap-center md:w-[64vw] lg:w-[46rem]">
            <div className="overflow-hidden rounded-[6px] outline-2 -outline-offset-1 outline-ink/15">
              <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => (i === active ? onOpen(x) : go(i))} className="block w-full">
                <ProjectScreen project={x} live={seen && i === active && !reduce} className="aspect-[16/10] w-full" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="wrap mt-4 md:max-w-[52rem]">
        <div className="flex items-center justify-between gap-4">
          <p className="text-hint tabular-nums" aria-live="polite"><span className="sr-only">{p.title}, </span>{t('deck.count', { i: active + 1, n: list.length })}</p>
          <div className="flex gap-2">
            {[[-1, 'deck.prev'], [1, 'deck.next']].map(([d, key]) => (
              <button key={key} type="button" onClick={() => go(active + d)} disabled={active + d < 0 || active + d >= list.length}
                className="press min-h-11 rounded-[4px] border-2 border-ink px-4 font-semibold disabled:border-mist disabled:text-hint">{t(key)}</button>
            ))}
          </div>
        </div>
        <div key={p.id} className="wipe-text mt-4 min-h-[15rem] md:min-h-[12rem]">
          <h3 className="text-[clamp(1.8rem,7vw,2.8rem)] font-extrabold leading-none tracking-tight">{p.title}</h3>
          <p className="mb-5 mt-3 text-lg leading-snug text-body">{p.short}</p>
          <Links project={p} onOpen={onOpen} t={t} />
        </div>
      </div>
    </section>
  )
}

export default function ProjectDeck() {
  const { t, c: { projects } } = useLang()
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 1024px) and (min-height: 600px)')
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(null)
  const list = useMemo(() => projects.filter(inFilter[filter]), [projects, filter])
  const View = wide && !reduce ? Drum : Rail

  return (
    <>
      <View list={list} filter={filter} onFilter={setFilter} onOpen={setOpen} t={t} reduce={reduce} />
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </>
  )
}
