import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/context'

const KEY = 'intro-seen'

// The 30-second motion graphic plays once per browser session, full screen, before the site.
// Muted autoplay with playsInline so phones play it inline; a visible Skip button and Escape
// end it. Visitors who ask for reduced motion, or whose browser refuses autoplay, go straight
// to the site.
function shouldShow() {
  try {
    if (sessionStorage.getItem(KEY)) return false
  } catch { /* storage blocked: still show once for this page view */ }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function IntroVideo() {
  const { t } = useLang()
  const [state, setState] = useState(() => (shouldShow() ? 'on' : 'off')) // on | leaving | off
  const [progress, setProgress] = useState(0)
  const video = useRef(null)
  const skip = useRef(null)

  const close = () => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    setState((s) => (s === 'on' ? 'leaving' : s))
  }

  useEffect(() => {
    if (state !== 'on') return
    document.documentElement.style.overflow = 'hidden'
    skip.current?.focus({ preventScroll: true })
    video.current?.play().catch(close)
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [state])

  useEffect(() => {
    if (state !== 'leaving') return
    const id = setTimeout(() => setState('off'), 450)
    return () => clearTimeout(id)
  }, [state])

  if (state === 'off') return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('intro.label')}
      className={`fixed inset-0 z-[90] grid place-items-center bg-canvas transition-opacity duration-[450ms] ${state === 'leaving' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <video
        ref={video}
        muted
        autoPlay
        playsInline
        preload="auto"
        poster="/intro/intro-poster.webp"
        onEnded={close}
        onError={close}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}
        className="h-full w-full object-contain"
      >
        <source src="/intro/intro.webm" type="video/webm" />
        <source src="/intro/intro.mp4" type="video/mp4" />
      </video>

      <button
        ref={skip}
        type="button"
        onClick={close}
        className="absolute bottom-6 right-5 min-h-12 rounded-full bg-ink px-6 font-semibold text-canvas transition-colors hover:bg-royal md:bottom-10 md:right-10"
      >
        {t('intro.skip')}
      </button>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-mist">
        <div className="h-full origin-left bg-royal" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}
