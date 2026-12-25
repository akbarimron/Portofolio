import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import PageHero from '../components/PageHero'
import SessionStage from '../components/gym/SessionStage'
import Heavy from '../components/ui/Heavy'
import Reveal from '../components/ui/Reveal'
import SafeImage from '../components/ui/SafeImage'
import { BendBar } from '../components/ui/Bar'
import { ExternalIcon } from '../components/ui/Icons'
import VideoLightbox from '../components/VideoLightbox'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

// The week as a bar with two plates on it. Plates drop with the scroll and the bar gives way.
function Week({ week }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'start 0.35'] })
  const p = useSpring(scrollYProgress, { stiffness: 190, damping: 13, mass: 0.6 })
  const bend = useTransform(p, (v) => (reduce ? 11 : v * 11))
  const ride = useTransform(bend, (v) => v * 0.86)
  return (
    <section className="wrap pb-20 pt-10 md:pb-28">
      <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[7fr_5fr] lg:items-end">
        <Heavy text={week.title} className="max-w-[13ch] text-[clamp(2.3rem,5.6vw,5rem)] leading-[0.95] tracking-[-0.035em]" />
        <p className="max-w-[34rem] text-lg leading-relaxed text-body">{week.text}</p>
      </div>
      <div ref={ref} className="relative mt-12">
        <BendBar bend={bend} />
        <ol className="-mt-[23px] grid grid-cols-7">
          {week.days.map((d) => (
            <motion.li key={d.name} style={{ y: ride }} className="flex flex-col items-center text-center">
              {d.focus ? (
                <a href={`#${d.to}`} className="press group relative -mt-[34px] flex h-[clamp(11rem,24vw,18rem)] w-full max-w-[9.5rem] flex-col items-center justify-end overflow-hidden rounded-[6px] bg-ink px-1 pb-4 text-paper hover:bg-royal">
                  <span className="absolute top-[34px] h-[14px] w-full bg-royal group-hover:bg-ink" aria-hidden="true" />
                  <span className="text-[clamp(0.95rem,1.9vw,1.5rem)] font-extrabold leading-none"><span className="md:hidden">{d.short}</span><span className="hidden md:inline">{d.name}</span></span>
                  <span className="mt-1.5 text-[clamp(0.76rem,1.2vw,1.05rem)] leading-tight">{d.focus}</span>
                  <span className="mt-1 text-[clamp(0.8rem,1.05vw,0.95rem)] leading-tight max-md:sr-only">{d.minutes}</span>
                </a>
              ) : (
                <span className="flex flex-col items-center pt-4">
                  <span className="text-[clamp(0.9rem,1.6vw,1.25rem)] leading-tight"><span className="md:hidden">{d.short}</span><span className="hidden md:inline">{d.name}</span></span>
                  <span className="mt-1 text-[clamp(0.76rem,1.05vw,0.95rem)] text-hint">{week.rest}</span>
                </span>
              )}
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Why({ why }) {
  return (
    <section className="wrap overflow-x-clip py-20 md:py-28">
      <Heavy text={why.title} className="max-w-[14ch] text-[clamp(2.3rem,5.6vw,5rem)] leading-[0.95] tracking-[-0.035em]" />
      <ol className="mt-10 md:mt-14">
        {why.items.map((x, i) => (
          <li key={x.title} className="grid items-center gap-x-10 gap-y-2 border-t-2 border-ink py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-9">
            <Heavy as="p" text={x.big} from={100} to={900} offset={['start 1', 'start 0.35']} className={`text-[clamp(4rem,12vw,10.5rem)] leading-[0.8] tracking-[-0.05em] text-royal ${i % 2 ? 'md:order-2 md:text-right' : ''}`} />
            <Reveal kind={i % 2 ? 'slide' : 'slideRight'}>
              <h3 className="text-2xl font-bold leading-tight tracking-tight md:text-3xl">{x.title}</h3>
              <p className="mt-2 max-w-[36rem] text-lg leading-relaxed text-body">{x.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}

// Pictures hang from the bar on their own strings and swing with the scroll.
function Ibaf({ ibaf }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [video, setVideo] = useState(false)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const drift = useTransform(p, [0, 1], reduce ? [0, 0] : [70, -70])
  const back = useTransform(p, [0, 1], reduce ? [0, 0] : [-40, 60])
  const [poster, ui] = ibaf.works
  const pic = (x, className, imgClass = '') => (
    <figure className={className}>
      <SafeImage src={images[x.image]} alt={x.title} className="w-full rounded-[6px]" imgClassName={`w-full object-cover ${imgClass}`} />
      <figcaption className="mt-2 text-[0.95rem] leading-snug text-body">{x.title}</figcaption>
    </figure>
  )
  return (
    <section ref={ref} className="overflow-x-clip bg-ice py-20 md:py-28">
      <div className="wrap grid gap-x-[5vw] gap-y-12 lg:grid-cols-[6fr_6fr]">
        <div>
          <Heavy text={ibaf.title} className="max-w-[11ch] text-[clamp(2.3rem,5.6vw,5rem)] leading-[0.95] tracking-[-0.035em]" />
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-body">{ibaf.text}</p>
          <button type="button" onClick={() => setVideo(true)} className="btn press mt-6 bg-royal text-left leading-tight text-surface hover:bg-ink">{ibaf.video.label}</button>
          <motion.div style={{ y: back }} className="mt-14 lg:max-w-[88%]">
            <Reveal kind="wipe">{pic(ibaf.photos[0], '')}</Reveal>
          </motion.div>
        </div>
        <motion.div style={{ y: drift }} className="grid content-start gap-10">
          <Reveal kind="swing" className="mx-auto w-full max-w-[26rem]">{pic(poster, '')}</Reveal>
          <Reveal kind="wipe">{pic(ui, '')}</Reveal>
          <div className="grid grid-cols-2 gap-5">
            <Reveal kind="slide">{pic(ibaf.photos[1], '', 'aspect-[4/3]')}</Reveal>
            <Reveal kind="slideRight">{pic(ibaf.photos[2], '', 'aspect-[4/3]')}</Reveal>
          </div>
        </motion.div>
      </div>
      {video && <VideoLightbox items={[{ title: 'Cinematography IBAF UPI Expo 2026', url: ibaf.video.href }]} start={0} onClose={() => setVideo(false)} />}
    </section>
  )
}

export default function GymPage() {
  const { c: { gym } } = useLang()
  return (
    <>
      <PageHero title={gym.title} intro={gym.intro} athlete />
      <Week week={gym.week} />
      {gym.sessions.map((s, i) => <SessionStage key={s.id} session={s} tone={i ? 'surface' : 'ice'} />)}
      <Why why={gym.why} />
      <Ibaf ibaf={gym.ibaf} />
    </>
  )
}
