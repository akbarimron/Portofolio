import { useEffect, useRef } from 'react'
import { useMotionValueEvent } from 'motion/react'
import useCanvas from '../../hooks/useCanvas'
import useVault from '../../hooks/useVault'
import { useLang } from '../../i18n/context'
import { scenes } from './scenes'

const ALL = [0.5, 0.5, 1, 1]

// The drawing of one post. `progress` (a motion value, 0..1) builds it up; `area` says which part of
// the canvas it fills. It is decoration, the text beside it says the same thing.
export default function PostScene({ name, progress, area = ALL, className = '' }) {
  const { t, c: { agentGroups } } = useLang()
  const cv = useRef(null)
  const vault = useVault()
  const words = { site: t('blog.site'), public: t('blog.public'), private: t('blog.private'), static: t('blog.static'), panel: t('blog.panel') }
  const paint = () => {
    const { ctx, w, h } = box.current
    if (ctx) scenes[name](ctx, w, h, progress.get(), { vault, words, area, skills: agentGroups.find((g) => g.id === 'skills') })
  }
  const box = useCanvas(cv, paint)
  useMotionValueEvent(progress, 'change', paint)
  useEffect(paint)
  useEffect(() => { document.fonts?.ready.then(paint) }, []) // canvas text needs the font
  return <canvas ref={cv} aria-hidden="true" className={className} />
}
