import { useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Heavy from '../components/ui/Heavy'
import Link from '../components/ui/Link'
import useCanvas from '../hooks/useCanvas'
import useScrollFrame from '../hooks/useScrollFrame'
import { moves } from '../components/gym/moves'
import { drawAthlete, mat, rigParts, shadow } from '../components/gym/draw'
import { camera, paint } from '../lib/solid'
import { useLang } from '../i18n/context'

const STOPS = [0, 0.2, 0.42, 0.7] // progress at which each phase of the muscle-up starts
const clamp = (v) => Math.min(1, Math.max(0, v))

// One muscle-up, pulled by the scroll, while the camera walks around the bar.
export default function GymTeaser() {
  const { c: { gym } } = useLang()
  const g = gym.home
  const reduce = useReducedMotion()
  const wrap = useRef(null), cv = useRef(null)
  const [phase, setPhase] = useState(0)
  const last = useRef(0), now = useRef(0.62)

  const draw = (p, time = 0) => {
    const { ctx, w, h } = box.current
    if (!ctx) return
    const tall = h > w, u = clamp((p - 0.12) / 0.7) * 0.8
    const pose = moves.muscleup.pose(u)
    const yaw = -0.62 + p * 1.14, dist = 6
    const cam = camera({
      w, h, yaw, pitch: 0.16 - p * 0.13, dist, target: [0, 1.74, 0],
      zoom: tall ? 2.12 : 1.62, shift: tall ? [0, -0.17] : [0.2, 0.015],
    })
    ctx.clearRect(0, 0, w, h)
    mat(ctx, cam, tall ? { x: 1.15, z: 0.75 } : { x: 1.7, z: 1.15 })
    // near end stops short of the lens, far end runs out of sight
    const near = Math.min(14, (dist - 1.2) / Math.max(0.12, Math.abs(Math.sin(yaw)))), span = yaw > 0 ? [40, near] : [near, 40]
    shadow(ctx, cam, pose, { rig: { ...moves.muscleup.rig, span: 1.6 } })
    // the bar gives a little under the pull, and hums back
    const sag = Math.sin(clamp(u / 0.4) * Math.PI) * 0.03 + Math.sin(time * 9) * 0.002
    for (const k of ['hip', 'chest', 'hand', 'foot']) pose[k] = [pose[k][0], pose[k][1] - sag, pose[k][2]]
    paint([...rigParts(ctx, { kind: 'bar', y: moves.muscleup.rig.y - sag }, cam, { span, posts: false }), ...drawAthlete(ctx, pose, cam)])
  }
  const box = useCanvas(cv, () => draw(now.current))

  useScrollFrame(wrap, (p, dt, time) => {
    now.current = p
    draw(p, time)
    let i = 0
    while (i < STOPS.length - 1 && p >= STOPS[i + 1]) i++
    if (i !== last.current) { last.current = i; setPhase(i) }
  }, { follow: 7, enabled: !reduce })

  return (
    <section id="gym" ref={wrap} className={`relative bg-ice ${reduce ? '' : 'h-[270vh]'}`}>
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-clip">
        <canvas ref={cv} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        {/* wide screens: the heading stands on the bar, the rest hangs below it */}
        <div className="wrap relative flex h-full flex-col justify-end pb-[max(1.5rem,4svh)] lg:justify-start lg:pb-0">
          <div className="lg:flex lg:h-[29.5svh] lg:items-end">
            <Heavy text={g.title} offset={['start 1.02', 'start 0.7']} className="text-[clamp(2.3rem,min(6vw,10svh),5.6rem)] leading-[0.92] tracking-[-0.035em] lg:max-w-[13ch]" />
          </div>
          <p className="mt-3 max-w-[27rem] text-[1.02rem] leading-snug text-body lg:mt-[12svh] lg:text-lg lg:leading-relaxed">{g.text}</p>
          <ol className="mt-4 grid gap-0 lg:mt-[3svh] lg:max-w-[27rem]">
            {g.phases.map((x, i) => {
              const on = reduce || i === phase
              return (
                <li key={x.name} aria-current={!reduce && on ? 'step' : undefined} className={`grid grid-cols-[6.2rem_1fr] items-baseline gap-3 border-t-2 py-1.5 transition-colors duration-300 lg:grid-cols-[7.5rem_1fr] lg:py-2 ${on ? 'border-royal' : 'border-mist max-lg:hidden'}`}>
                  <span className={`text-lg leading-tight transition-[font-weight] duration-300 lg:text-xl ${on ? 'font-extrabold' : 'font-normal text-hint'}`}>{x.name}</span>
                  <span className={`leading-snug transition-opacity duration-300 ${on ? 'text-ink' : 'opacity-0'}`}>{x.cue}</span>
                </li>
              )
            })}
          </ol>
          <Link to="/kalistenik" className="btn press mt-4 self-start bg-royal text-surface hover:bg-ink lg:mt-[3svh]">{g.cta}</Link>
        </div>
      </div>
    </section>
  )
}
