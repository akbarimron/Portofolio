import { useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import SafeImage from '../components/ui/SafeImage'
import DetailDialog from '../components/DetailDialog'
import useMedia from '../hooks/useMedia'
import useScrollFrame from '../hooks/useScrollFrame'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

const GAP = 980 // px between two photos along the wall
const LENS = 1200

// Where things stand in the room, as shares of the stage. `eye` is the point everything runs to.
const ROOM = {
  wide: { eye: [0.43, 0.38], floor: 0.8, photo: 0.735, carpet: [0.53, 0.17], wall: 0.965, s: 1.18 },
  tall: { eye: [0.4, 0.3], floor: 0.62, photo: 0.57, carpet: [0.16, 0.3], wall: 0.98, s: 0.67 },
}
const pct = (v) => `${(v * 100).toFixed(2)}%`

// The room itself never changes while the camera moves, so its floor and wall are two flat shapes:
// the near corner of the room, and the same corner at the far end.
function shell({ eye: [ex, ey], floor, wall }) {
  const far = 0.132, x = ex + (wall - ex) * far, y = ey + (floor - ey) * far
  const edge = floor + ((floor - ey) / (wall - ex)) * (1 - wall)
  const poly = (...pts) => `polygon(${pts.map(([a, b]) => `${pct(a)} ${pct(b)}`).join(', ')})`
  return { floor: poly([0, y], [x, y], [1, edge], [1, 1], [0, 1]), wall: poly([x, 0], [1, 0], [1, edge], [x, y]) }
}

function Photo({ a, i, cam, room, onOpen }) {
  const transform = useTransform(cam, (c) => {
    const d = i - c, turn = d > 0 ? -12 - Math.min(1, d) * 40 : -12 + Math.max(-1, d * 1.5) * 44
    return `translate(-50%, 0) translateZ(${(-d * GAP).toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`
  })
  const visibility = useTransform(cam, (c) => (i - c < -1.06 || i - c > 4.6 ? 'hidden' : 'visible'))
  const opacity = useTransform(cam, (c) => Math.min(1, Math.max(0, 1.45 - (i - c) * 0.32)))
  const [tall] = a.size
  return (
    <motion.div onClick={onOpen} className="absolute origin-bottom cursor-pointer bg-surface p-2.5 shadow-[0_0_0_2px_var(--color-ink)]" style={{ left: pct(room.photo), bottom: pct(1 - room.floor), height: `calc(${tall} * ${room.s}svh)`, aspectRatio: a.ratio, transform, visibility, opacity }}>
      <SafeImage src={images[a.image]} alt="" className="h-full w-full" />
    </motion.div>
  )
}

// A walk down a gallery: the camera moves along the wall, each award comes out of the distance, turns
// to face you, and goes by. The ember bar is the carpet.
function Walk({ items, onOpen }) {
  const { t } = useLang()
  const wide = useMedia('(min-aspect-ratio: 1/1)')
  const room = wide ? ROOM.wide : ROOM.tall
  const walls = shell(room)
  const wrap = useRef(null)
  const cam = useMotionValue(-0.7)
  const [at, setAt] = useState(0)
  const n = items.length
  useScrollFrame(wrap, (p) => {
    const c = -0.7 + p * (n - 0.15)
    cam.set(c)
    setAt(Math.min(n - 1, Math.max(0, Math.round(c))))
  }, { follow: 7, idle: false })
  const seams = useTransform(cam, (c) => `translateZ(1120px) rotateX(-90deg) translateY(${((c * GAP) % GAP) - GAP}px)`)

  const goTo = (i) => (e) => {
    if (!e.currentTarget.matches(':focus-visible')) return
    const el = wrap.current
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + 0.7) / (n - 0.15)) * (el.offsetHeight - window.innerHeight), behavior: 'instant' })
  }

  return (
    <div ref={wrap} style={{ height: `${100 + n * 52}vh` }}>
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-clip">
        <span aria-hidden="true" className="absolute inset-0 bg-mist" style={{ clipPath: walls.floor }} />
        <span aria-hidden="true" className="absolute inset-0 bg-surface" style={{ clipPath: walls.wall }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ perspective: `${LENS}px`, perspectiveOrigin: `${pct(room.eye[0])} ${pct(room.eye[1])}` }}>
          <motion.span className="absolute block origin-top bg-royal" style={{ top: pct(room.floor), left: pct(room.carpet[0] - room.carpet[1] / 2), width: pct(room.carpet[1]), height: 9000, transform: seams, backgroundImage: `repeating-linear-gradient(180deg, transparent 0 ${GAP - 14}px, rgb(27 22 17 / 0.35) ${GAP - 14}px ${GAP}px)` }} />
          <div className="absolute inset-0 [transform-style:preserve-3d]">
            {items.map((a, i) => <Photo key={a.id} a={a} i={i} cam={cam} room={room} onOpen={() => onOpen(a)} />)}
          </div>
        </div>

        <div className="wrap pointer-events-none relative h-full">
          <SectionHeading title={t('honors.title')} className="max-w-[9ch] pt-[max(4.8rem,11svh)] lg:!text-[clamp(2.4rem,4.4vw,4.6rem)]" />
          <ol className={wide ? 'absolute left-[max(2.5rem,5vw)] top-[37svh] w-[min(27rem,31vw)]' : 'absolute inset-x-5 bottom-[max(1rem,2.5svh)] md:inset-x-10'}>
            {items.map((a, i) => (
              <li key={a.id} className={`pointer-events-auto max-md:bg-surface max-md:p-4 transition-[clip-path,transform] duration-500 ease-emph ${i ? 'absolute inset-x-0 bottom-0 md:bottom-auto md:top-0' : ''}`} style={i === at ? { clipPath: 'inset(-10% -10% -10% -10%)' } : { clipPath: i < at ? 'inset(-10% 110% -10% -10%)' : 'inset(-10% -10% -10% 110%)', transform: `translateX(${i < at ? -40 : 40}px)`, pointerEvents: 'none' }}>
                <p className="text-lg leading-snug">{a.level}{/^\d/.test(a.year) ? `, ${a.year}` : ''}</p>
                <p className="mt-1 text-[clamp(1.6rem,2.5vw,2.6rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">{a.title}</p>
                <p className="mt-2.5 leading-snug lg:text-lg">{a.sub}</p>
                <button type="button" onFocus={goTo(i)} onClick={() => onOpen(a)} aria-label={t('detail.viewOf', { title: a.title })} className="btn press mt-4 bg-ink text-paper hover:bg-royal max-md:w-full">{t('detail.view')}</button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

export default function Honors() {
  const { t, c: { awards, featuredAward, awardDetail, wall } } = useLang()
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(null)
  const items = [...awards, featuredAward].map((a) => ({ ...wall.find((w) => w.id === a.id), ...a }))

  return (
    <section id="honors" className="relative bg-ice">
      {reduce ? (
        <div className="wrap py-24">
          <SectionHeading title={t('honors.title')} />
          <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <li key={a.id}>
                <SafeImage src={images[a.image]} alt="" className="aspect-[4/3]" />
                <p className="mt-4">{a.level}{/^\d/.test(a.year) ? `, ${a.year}` : ''}</p>
                <h3 className="mt-1 text-2xl font-extrabold leading-tight">{a.title}</h3>
                <p className="mt-2 text-body">{a.sub}</p>
                <button type="button" onClick={() => setOpen(a)} aria-label={t('detail.viewOf', { title: a.title })} className="textlink">{t('detail.view')}</button>
              </li>
            ))}
          </ul>
        </div>
      ) : <Walk items={items} onOpen={setOpen} />}
      {open && (
        <DetailDialog
          title={open.title}
          subtitle={`${open.sub}. ${open.level}`}
          detail={awardDetail[open.id]}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}
