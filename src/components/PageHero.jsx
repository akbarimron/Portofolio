import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import SceneLayer from './SceneLayer'
import Link from './ui/Link'
import useSceneInput from '../hooks/useSceneInput'
import { useLang } from '../i18n/context'
import { ease } from '../lib/motion'

// Opening frame for the inner pages: the live 3D scene, a giant title, one line of
// intro, and plain jump links to the sections below.
export default function PageHero({ title, intro, jumps = [] }) {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const input = useSceneInput(ref)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(p, [0, 1], ['0%', '-35%'])
  const fade = useTransform(p, [0, 0.7], [1, 0])
  const enter = (delay) => (reduce ? {} : {
    initial: { opacity: 0, y: 40, filter: 'blur(12px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
    transition: { duration: 1.1, ease, delay },
  })

  return (
    <section ref={ref} className="relative isolate flex min-h-[78dvh] items-end overflow-hidden pb-16 pt-36">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_100%,rgb(255_106_61/0.22),transparent_70%),radial-gradient(40%_50%_at_10%_10%,rgb(159_180_255/0.14),transparent_70%)]" />
      <SceneLayer layer="page" input={input} watch={ref} className="opacity-90" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-canvas to-transparent" />

      <motion.div style={reduce ? undefined : { y, opacity: fade }} className="wrap relative">
        <motion.p className="mb-6" {...enter(0)}>
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-body transition-colors hover:text-ink">
            <span aria-hidden="true">&larr;</span> {t('page.back')}
          </Link>
        </motion.p>
        <motion.h1 className="max-w-5xl text-[clamp(3.5rem,min(11vw,18dvh),10rem)] font-bold leading-[0.88] tracking-[-0.045em] text-ink" {...enter(0.1)}>
          <span className="text-gradient">{title}</span>
        </motion.h1>
        <motion.p className="mt-8 max-w-xl text-lg leading-relaxed text-body md:text-xl" {...enter(0.25)}>{intro}</motion.p>
        {jumps.length > 0 && (
          <motion.nav aria-label={t('page.jump')} className="mt-10 flex flex-wrap gap-2" {...enter(0.35)}>
            {jumps.map((j) => (
              <a key={j.id} href={`#${j.id}`} className="inline-flex min-h-11 items-center rounded-full border border-mist bg-canvas/40 px-5 text-sm font-medium text-ink backdrop-blur-md transition-colors hover:border-royal hover:text-royal">
                {j.label}
              </a>
            ))}
          </motion.nav>
        )}
      </motion.div>
    </section>
  )
}
