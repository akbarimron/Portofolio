import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import SceneLayer from '../components/SceneLayer'
import { ExternalIcon } from '../components/ui/Icons'
import useSceneInput from '../hooks/useSceneInput'
import { useLang } from '../i18n/context'
import { ease } from '../lib/motion'

// Cinematic opening frame, four planes deep:
//  1. live three.js scene (chrome, glass and ember objects, dust)
//  2. the name, set huge across the stage
//  3. the 3D character (Nano Banana 3 render) standing in front of the name
//  4. two out-of-focus objects close to the lens
// Every plane drifts at its own speed with the pointer and with scroll.
export default function Hero() {
  const { t, c: { profile } } = useLang()
  const links = Object.entries(profile.links).filter(([, href]) => href)
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const input = useSceneInput(ref)

  // pointer parallax for the DOM planes (the canvases read the same input)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 60, damping: 18, mass: 0.6 })
  const sy = useSpring(py, { stiffness: 60, damping: 18, mass: 0.6 })
  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return undefined
    const onMove = (e) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1)
      py.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, px, py])

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const titleY = useTransform(p, [0, 1], ['0%', '-55%'])
  const titleFade = useTransform(p, [0, 0.6], [1, 0])
  const charY = useTransform(p, [0, 1], ['0%', '14%'])
  const charScale = useTransform(p, [0, 1], [1, 0.9])
  const titleX = useTransform(sx, (v) => v * -14)
  const charX = useTransform(sx, (v) => v * 22)
  const charRot = useTransform(sx, (v) => v * 2.5)
  const charTilt = useTransform(sy, (v) => v * -2)

  const enter = (delay, extra = {}) => (reduce ? {} : {
    initial: { opacity: 0, y: 40, filter: 'blur(12px)', ...extra.from },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' }, ...extra.to },
    transition: { duration: 1.2, ease, delay },
  })

  return (
    <section id="top" ref={ref} className="relative isolate h-dvh min-h-[600px] overflow-hidden bg-canvas">
      {/* light: ember bloom behind the character, cool wash top-left */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(42%_48%_at_50%_78%,rgb(255_106_61/0.32),transparent_70%),radial-gradient(40%_50%_at_12%_18%,rgb(159_180_255/0.16),transparent_70%),radial-gradient(60%_60%_at_88%_10%,rgb(51_77_175/0.22),transparent_70%)]" />

      <SceneLayer layer="back" input={input} watch={ref} />

      <motion.h1
        style={reduce ? undefined : { y: titleY, x: titleX, opacity: titleFade }}
        className="absolute inset-x-0 top-[17%] flex flex-col items-center px-3 text-center font-bold uppercase leading-[0.82] tracking-[-0.045em] text-ink md:top-[13%] md:flex-row md:justify-center md:gap-[0.22em] text-[clamp(4.25rem,min(17vw,22dvh),9rem)] md:text-[clamp(5rem,min(13.4vw,30dvh),16rem)]"
      >
        <span className="sr-only">{profile.first} {profile.last}</span>
        <motion.span aria-hidden="true" className="block" {...enter(0.15)}>Akbar</motion.span>
        <motion.span aria-hidden="true" className="block" {...enter(0.28)}><span className="text-gradient">Imron</span></motion.span>
      </motion.h1>

      {/* the character stands in front of the name; its feet fade into the floor */}
      <motion.div
        style={reduce ? undefined : { y: charY, x: charX, scale: charScale, rotateY: charRot, rotateX: charTilt, transformPerspective: 1200 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 flex origin-bottom justify-center"
      >
        <motion.img
          src="/hero/akbar-3d.webp"
          srcSet="/hero/akbar-3d-640.webp 640w, /hero/akbar-3d.webp 1024w"
          sizes="(min-width: 768px) 70vh, 90vw"
          alt={t('hero.characterAlt', { name: `${profile.first} ${profile.last}` })}
          fetchPriority="high"
          className="h-[min(66dvh,40rem)] w-auto max-w-none [mask-image:linear-gradient(to_bottom,black_78%,transparent)] drop-shadow-[18px_0_40px_rgb(255_106_61/0.35)] md:h-[min(76dvh,56rem)]"
          {...(reduce ? {} : {
            initial: { opacity: 0, y: 120, scale: 0.94 },
            animate: { opacity: 1, y: 0, scale: 1 },
            transition: { duration: 1.4, ease, delay: 0.35 },
          })}
        />
      </motion.div>

      <SceneLayer layer="front" input={input} watch={ref} className="blur-[3px]" />

      {/* floor: keeps the bottom copy readable over the character's waist */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-canvas via-canvas/80 to-transparent md:h-[30%]" />

      <div className="wrap absolute inset-x-0 bottom-0 flex flex-col gap-6 pb-8 md:flex-row md:items-end md:justify-between md:pb-10">
        <motion.div className="max-w-md" {...enter(0.7)}>
          <p className="text-lg font-semibold leading-snug text-ink md:text-xl">{profile.role}</p>
          <p className="mt-2 text-base text-body">{t('hero.edu')}</p>
        </motion.div>
        <motion.div className="flex flex-wrap items-center gap-3" {...enter(0.82)}>
          <a href="#projects" className="rounded-full bg-royal px-7 py-3.5 font-semibold text-canvas transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-ink">
            {t('hero.projects')}
          </a>
          <a href="#contact" className="rounded-full border border-ink/25 bg-canvas/40 px-7 py-3.5 font-medium text-ink backdrop-blur-md transition-colors duration-200 hover:border-ink">
            {t('hero.message')}
          </a>
          {links.map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 px-2 text-body transition-colors hover:text-ink">
              {name} <ExternalIcon />
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
