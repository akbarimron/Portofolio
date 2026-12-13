import { lazy, Suspense, useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import ErrorBoundary from './ui/ErrorBoundary'

const HeroScene = lazy(() => import('./three/HeroScene'))

// Click-through, lazily loaded three.js layer. It renders only while `watch`
// (the section it decorates) is on screen; with reduced motion it draws one still frame.
export default function SceneLayer({ layer, input, watch, className = '' }) {
  const reduce = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = watch.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [watch])

  const [mounted, setMounted] = useState(false)
  useEffect(() => { if (visible) setMounted(true) }, [visible])

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 transition-opacity duration-[1400ms] ease-emph ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}
    >
      {mounted && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <HeroScene layer={layer} input={input} active={visible} still={!!reduce} onReady={() => setReady(true)} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  )
}
