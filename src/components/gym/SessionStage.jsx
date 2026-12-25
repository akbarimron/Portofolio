import { useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Heavy from '../ui/Heavy'
import Mover from './Mover'
import useCanvas from '../../hooks/useCanvas'
import useScrollFrame from '../../hooks/useScrollFrame'
import { between, blend, frame, moves } from './moves'
import { drawAthlete, mat, rigParts, shadow } from './draw'
import { camera, paint } from '../../lib/solid'
import { useLang } from '../../i18n/context'

const EACH = 58 // vh of scroll per movement
// degrees the camera walks during one movement; it is back at zero where two movements meet
const swing = (f, i, n) => Math.sin((f + (i % 2)) * Math.PI * 2) * 13 * (i === 0 && f < 0.5 ? f * 2 : i === n - 1 && f > 0.5 ? (1 - f) * 2 : 1)

// One training session on one stage. The athlete keeps repeating the current movement; scrolling
// walks the camera around and carries him over to the next one, bars and all.
export default function SessionStage({ session, tone = 'ice' }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const wrap = useRef(null), cv = useRef(null)
  const [active, setActive] = useState(0)
  const cur = useRef(0), clock = useRef(0)
  const list = session.moves, n = list.length
  const box = useCanvas(cv)

  useScrollFrame(wrap, (p, dt) => {
    const { ctx, w, h } = box.current
    clock.current += dt
    const x = p * n * 0.9999, i = Math.min(n - 1, Math.floor(x)), f = x - i
    // the hand-over takes the last fifth of each movement and the first fifth of the next
    const t1 = i < n - 1 && f > 0.8 ? (f - 0.8) / 0.4 : 0, t0 = i > 0 && f < 0.2 ? 0.5 + f / 0.4 : 0
    const a = moves[list[t0 ? i - 1 : i].move], b = moves[list[t1 ? i + 1 : i].move], k = t0 || t1
    if (ctx) {
      const at = (m) => m.pose((clock.current / m.rep) % 1)
      const pose = k ? blend(at(a), at(b), k) : at(a), v = k ? between(frame(a), frame(b), k) : frame(a)
      const tall = h > w, yaw = ((v.yaw + swing(f, i, n)) * Math.PI) / 180
      const cam = camera({ w, h, yaw, pitch: 0.12, dist: 6.2, target: [0, v.y, 0], zoom: v.zoom * (tall ? 1.08 : 0.93), shift: tall ? [0, -0.07] : [0.09, 0] })
      ctx.clearRect(0, 0, w, h)
      mat(ctx, cam, { color: tone === 'ice' ? '#e2d8c9' : '#f3ede3' })
      shadow(ctx, cam, pose)
      const same = a.rig.kind === 'bar' && b.rig.kind === 'bar'
      const rigs = !k ? rigParts(ctx, a.rig, cam)
        : same ? rigParts(ctx, { kind: 'bar', y: a.rig.y + (b.rig.y - a.rig.y) * k }, cam)
          : [...rigParts(ctx, a.rig, cam, { k: 1 - k * 1.6 }), ...rigParts(ctx, b.rig, cam, { k: k * 1.6 - 0.6 })]
      if (a.rig.kind === 'track' || b.rig.kind === 'track') track(ctx, cam, clock.current, a.rig.kind === 'track' ? (k ? 1 - k : 1) : k)
      paint([...rigs, ...drawAthlete(ctx, pose, cam)])
    }
    const next = f > 0.99 && i < n - 1 ? i + 1 : i
    if (next !== cur.current) { cur.current = next; setActive(next) }
  }, { follow: 8, enabled: !reduce })

  const go = (i) => {
    const el = wrap.current, run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + run * ((i + 0.5) / n), behavior: 'smooth' })
  }
  const bg = tone === 'ice' ? 'bg-ice' : 'bg-surface'

  if (reduce) {
    return (
      <section id={session.id} className={`${bg} py-20`}>
        <div className="wrap">
          <h2 className="text-[clamp(2.3rem,5.6vw,5rem)] font-extrabold leading-[0.95] tracking-tight">{session.title}</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m) => (
              <li key={m.move}>
                <Mover id={m.move} label={m.name} className="aspect-square w-full" />
                <h3 className="mt-3 text-2xl font-bold">{m.name}</h3>
                <p className="font-semibold text-royal">{m.dose}</p>
                <p className="mt-1 text-body">{m.cue}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  const m = list[active]
  return (
    <section id={session.id} ref={wrap} className={`relative ${bg}`} style={{ height: `${100 + n * EACH}vh` }}>
      <div className="sticky top-0 h-svh min-h-[32rem] overflow-clip">
        {/* the dose, as large as the wall behind him */}
        <p key={`${m.move}-big`} aria-hidden="true" style={{ '--len': m.big.length }} className={`wipe-text pointer-events-none absolute left-[35vw] right-[5vw] top-[8svh] whitespace-nowrap text-center text-[calc(112vw/var(--len))] font-extrabold leading-none tracking-[-0.05em] max-lg:hidden ${tone === 'ice' ? 'text-[#eadfce]' : 'text-[#f6efe5]'}`}>{m.big}</p>
        <canvas ref={cv} role="img" aria-label={m.name} className="absolute inset-0 h-full w-full" />
        <div className="wrap pointer-events-none relative flex h-full flex-col justify-between pb-[max(1.25rem,3.5svh)] pt-[max(5rem,10svh)]">
          <Heavy text={session.title} className="max-w-[10ch] text-[clamp(1.9rem,min(4.4vw,8svh),4rem)] leading-[0.95] tracking-[-0.03em]" />
          <div className="lg:max-w-[25rem]">
            <div key={m.move} className="wipe-text min-h-[9.4rem]" aria-live="polite">
              <h3 className="text-[clamp(1.9rem,min(4vw,7svh),3.4rem)] font-extrabold leading-none tracking-tight">{m.name}</h3>
              <p className="mt-2 text-xl font-bold text-royal">{m.dose}</p>
              <p className="mt-2 max-w-[24rem] text-[1.05rem] leading-snug text-body">{m.cue}</p>
            </div>
          </div>
        </div>
        {/* the weight stack of a cable machine: the pin sits in the movement on stage */}
        <ol aria-label={t('gym.moves')} className="absolute z-10 flex max-lg:inset-x-5 max-lg:bottom-1 max-lg:hidden lg:right-[max(2.5rem,5vw)] lg:top-1/2 lg:w-[13.5rem] lg:-translate-y-1/2 lg:flex-col lg:gap-[3px]">
          {list.map((x, i) => (
            <li key={x.move} className="flex-1">
              <button type="button" onClick={() => go(i)} aria-current={i === active ? 'step' : undefined}
                className={`press relative flex h-12 w-full items-center px-4 text-left text-[0.98rem] leading-tight transition-[background-color,color,transform] duration-300 ease-emph ${i === active ? '-translate-x-3 bg-royal font-bold text-surface' : 'bg-ink text-paper hover:bg-body'}`}>
                {x.name}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// the lane slides past under the runner
function track(ctx, cam, time, alpha) {
  ctx.save()
  ctx.globalAlpha = alpha; ctx.strokeStyle = '#d23c07'; ctx.lineCap = 'butt'
  for (const x of [-0.75, 0.75]) for (let i = -3; i < 4; i++) {
    const z = i * 0.62 - ((time * 2.6) % 0.62), z0 = Math.max(-1.05, Math.min(1.05, z)), z1 = Math.max(-1.05, Math.min(1.05, z + 0.34))
    if (z1 - z0 < 0.02) continue
    const a = cam([x, 0, z0]), b = cam([x, 0, z1])
    ctx.lineWidth = 0.045 * a.k; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  }
  ctx.restore()
}
