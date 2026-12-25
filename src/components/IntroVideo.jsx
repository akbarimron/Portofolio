import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n/context'
import { closeIntro, useIntro } from '../lib/intro'
import { easeOut } from '../lib/motion'

const FILES = { webm: '/intro/opening-45.webm', mp4: '/intro/opening-45.mp4', poster: '/intro/opening-45.webp' }

// The opening film plays once per browser session, over the page. It starts muted, because browsers
// block sound that nobody asked for; one press on "Nyalakan suara" restarts it with music. A replay
// from the footer starts with sound right away. Skip, Escape and the end of the film all close it.
// A native <dialog> keeps keys and screen readers inside while it covers the page.
export default function IntroVideo() {
  const { phase, replay } = useIntro()
  return <AnimatePresence>{phase === 'on' && <Film key="film" replay={replay} />}</AnimatePresence>
}

function Film({ replay }) {
  const { t } = useLang()
  const box = useRef(null)
  const video = useRef(null)
  const skip = useRef(null)
  const line = useRef(null)
  const [muted, setMuted] = useState(!replay)

  useEffect(() => {
    const v = video.current, before = document.activeElement
    document.documentElement.style.overflow = 'hidden'
    if (!box.current.open) box.current.showModal()
    skip.current?.focus({ preventScroll: true })
    v.muted = !replay
    v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(closeIntro) })
    let id
    const tick = () => {
      if (line.current) line.current.style.transform = `scaleX(${v.currentTime / (v.duration || 45)})`
      id = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(id)
      document.documentElement.style.overflow = ''
      before?.focus?.({ preventScroll: true })
    }
  }, [replay])

  const sound = () => {
    const v = video.current
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted && v.currentTime < 12) v.currentTime = 0 // heard from the first beat
    v.play().catch(() => {})
  }

  return (
    <motion.dialog
      ref={box}
      aria-label={t('intro.label')}
      onCancel={(e) => { e.preventDefault(); closeIntro() }}
      exit={{ y: '-100%', transition: { duration: 0.55, ease: easeOut } }}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col overflow-visible border-b-[14px] border-royal bg-canvas text-ink backdrop:bg-transparent"
    >
      <div className="relative min-h-0 flex-1">
        <video ref={video} playsInline preload="auto" poster={FILES.poster} onEnded={closeIntro} onError={closeIntro} className="absolute inset-0 h-full w-full object-contain">
          <source src={FILES.webm} type="video/webm" />
          <source src={FILES.mp4} type="video/mp4" />
        </video>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-3 md:absolute md:inset-x-0 md:bottom-0 md:px-10 md:pb-8">
        <button type="button" aria-pressed={!muted} onClick={sound} className="press btn bg-ink text-canvas hover:bg-royal">
          {muted ? t('intro.sound') : t('intro.mute')}
        </button>
        <button ref={skip} type="button" onClick={closeIntro} className="press btn border-2 border-ink bg-canvas text-ink hover:border-royal hover:text-royal">
          {t('intro.skip')}
        </button>
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 -bottom-[14px] h-[14px] bg-mist">
        <div ref={line} className="h-full origin-left bg-royal" style={{ transform: 'scaleX(0)' }} />
      </div>
    </motion.dialog>
  )
}
