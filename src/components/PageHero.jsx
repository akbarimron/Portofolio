import { useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import useCanvas from '../hooks/useCanvas'
import { moves } from './gym/moves'
import { drawAthlete } from './gym/draw'
import { camera, paint } from '../lib/solid'

const G = 5200 // px/s2, how heavy the letters fall
const DROP = 460 // px they fall from
const clamp = (v) => Math.min(1, Math.max(0, v))

// how far the bar is pushed down at x by a load at a (0..1 along the bar)
const lever = (x, a) => Math.sin((Math.PI / 2) * (x < a ? x / a : (1 - x) / (1 - a)))

// Opening of the inner pages: the letters of the title drop onto the ember bar one by one, the bar
// takes each hit and swings out. Scrolling loads the bar, and a letter hops when it is touched.
// `athlete` hangs the calisthenics figure under it; every pull bends the bar.
export default function PageHero({ title, intro, jumps = [], label, athlete = false }) {
  const reduce = useReducedMotion()
  const root = useRef(null), bar = useRef(null), line = useRef(null), cv = useRef(null)
  const glyphs = useRef([])
  const letters = useMemo(() => [...title], [title])
  const hop = useRef(() => {})
  const box = useCanvas(cv)

  useEffect(() => {
    const el = root.current
    const n = letters.length, fall = Math.sqrt((2 * DROP) / G)
    // a fixed shuffle: neighbours do not land one after another
    const order = letters.map((_, i) => (i * 5 + 2) % n).map((o, i) => ({ o, i })).sort((a, b) => a.o - b.o || a.i - b.i)
    const land = Array(n).fill(0)
    order.forEach(({ i }, k) => { land[i] = 0.1 + fall + k * Math.min(0.055, 0.45 / n) })
    const hits = reduce ? [] : land.map((t, i) => ({ t, i, a: 15 }))
    const jump = Array(n).fill(null)
    let at = [], id = 0, start = null, seen = true, sag = 0, last = 0

    const measure = () => {
      const W = window.innerWidth
      at = glyphs.current.slice(0, n).map((g) => { const r = g.parentElement.getBoundingClientRect(); return clamp((r.left + r.width / 2) / W) })
    }
    const wave = (x, t) => {
      let y = 0
      for (const h of hits) { const s = t - h.t; if (s > 0 && s < 2.4) y += h.a * lever(x, at[h.i] ?? 0.5) * Math.exp(-s * 4.2) * Math.sin(s * 24) }
      return y
    }

    const frame = (now) => {
      start ??= now
      const t = (now - start) / 1000, dt = Math.min(0.05, t - last); last = t
      const r = el.getBoundingClientRect(), gone = clamp(-r.top / (r.height * 0.8))
      sag += (gone * 74 - sag) * (1 - Math.exp(-dt * 10))
      const pull = athlete && !reduce ? athletePull(t) : athlete ? 0.35 : 0
      const load = (x) => wave(x, t) + sag * Math.sin(Math.PI * x) + (athlete ? (6 + pull * 9) * lever(x, spot()) : 0)

      let d = ''
      for (let k = 0; k <= 32; k++) d += `${k ? 'L' : 'M'}${(k * 100) / 32} ${(60 + load(k / 32)).toFixed(2)}`
      line.current.setAttribute('d', d)

      let busy = t < (land.at(-1) ?? 0) + 3
      glyphs.current.slice(0, n).forEach((g, i) => {
        const x = at[i], base = load(x), tilt = (load(clamp(x + 0.02)) - load(clamp(x - 0.02))) / (window.innerWidth * 0.04)
        let y = base, heavy = 800
        const s = t - (land[i] - fall)
        if (!reduce && s < fall) { y = s < 0 ? -DROP * 1.4 : -DROP + (G * s * s) / 2 + base; heavy = 200 }
        const j = jump[i]
        if (j) {
          const q = t - j, v = 760, air = (2 * v) / G
          if (q < air) { y = base - v * q + (G * q * q) / 2; busy = true } else { jump[i] = null; hits.push({ t, i, a: 9 }) }
        }
        g.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(Math.atan(tilt) * 57.3).toFixed(2)}deg)`
        g.style.fontVariationSettings = `"wght" ${heavy}`
        g.style.visibility = !reduce && s < 0 ? 'hidden' : 'visible'
      })
      while (hits.length && t - hits[0].t > 2.6) hits.shift()
      if (athlete) drawFigure(t, load)
      if (Math.abs(gone * 74 - sag) > 0.2 || hits.length || athlete) busy = true
      id = seen && busy && !(reduce && t > 0.3) ? requestAnimationFrame(frame) : 0
    }

    const spot = () => (window.innerWidth < 1024 ? 0.76 : 0.8)
    const athletePull = (t) => { const u = ((t + 1.2) / moves.pullup.rep) % 1; return Math.sin(clamp(u / 0.45) * Math.PI) }
    const drawFigure = (t, load) => {
      const { ctx, w, h } = box.current
      if (!ctx) return
      const by = bar.current.getBoundingClientRect().top - el.getBoundingClientRect().top + 60 + load(spot()), px = Math.min(w * 0.36, (h - by) / 2.18) // px per metre
      const m = moves.pullup, pose = m.pose(reduce ? 0.2 : ((t + 1.2) / m.rep) % 1), dist = 7
      const view = { w, h, yaw: 0, pitch: 0, dist, target: [0, m.rig.y, 0], zoom: (px * dist) / Math.min(w, h) }
      const cam = camera({ ...view, shift: [spot() - 0.5, by / h - 0.5] })
      ctx.clearRect(0, 0, w, h)
      paint(drawAthlete(ctx, pose, cam))
    }

    const wake = () => { if (!id) id = requestAnimationFrame(frame) }
    hop.current = (i) => { if (reduce || jump[i] !== null || start === null) return; const t = (performance.now() - start) / 1000; if (t > land[i] + 0.2) { jump[i] = t; wake() } }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() })
    const ro = new ResizeObserver(() => { measure(); wake() })
    document.fonts.ready.then(() => { measure(); wake() })
    measure(); io.observe(el); ro.observe(el)
    window.addEventListener('scroll', wake, { passive: true })
    return () => { cancelAnimationFrame(id); io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', wake) }
  }, [letters, reduce, athlete, box])

  const long = letters.length
  return (
    <section ref={root} className="relative overflow-x-clip pt-28 md:pt-32">
      <div className="wrap">
        <h1 className="text-[length:var(--fs)] leading-[0.86] tracking-[-0.04em]" style={{ '--fs': `clamp(3.4rem, min(${(150 / long).toFixed(1)}vw, ${athlete ? 30 : 42}svh), 19rem)` }}>
          <span className="sr-only">{title}</span>
          <span aria-hidden="true" className="flex">
            {letters.map((l, i) => (
              <span key={i} className="relative inline-block whitespace-pre pb-[0.02em]" onPointerEnter={() => hop.current(i)} onPointerDown={() => hop.current(i)}>
                <span className="invisible" style={{ fontVariationSettings: '"wght" 800' }}>{l}</span>
                <span ref={(e) => { glyphs.current[i] = e }} className="absolute inset-0 origin-bottom will-change-transform" style={{ fontVariationSettings: '"wght" 800' }}>{l}</span>
              </span>
            ))}
          </span>
        </h1>
      </div>
      <svg ref={bar} viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none -mt-[53px] block h-[200px] w-full overflow-visible">
        <path ref={line} d="M0 60L100 60" fill="none" stroke="var(--color-royal)" strokeWidth="14" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className={`wrap relative -mt-[88px] ${athlete ? 'min-h-[max(17rem,36svh)] pb-6' : 'pb-16 md:pb-24'}`}>
        <p className={`text-[1.15rem] leading-relaxed text-body md:text-[1.45rem] md:leading-relaxed ${athlete ? 'max-w-[54%] md:max-w-[32rem]' : 'max-w-[38rem]'}`}>{intro}</p>
        {jumps.length > 0 && (
          <nav aria-label={label} className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
            {jumps.map((j) => <a key={j.id} href={`#${j.id}`} className="textlink press text-lg hover:text-royal">{j.label}</a>)}
          </nav>
        )}
      </div>
      {athlete && <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />}
    </section>
  )
}
