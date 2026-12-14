import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { CloseIcon, ExternalIcon } from './ui/Icons'
import { autoplay, toEmbed } from '../lib/embed'
import { useLang } from '../i18n/context'
import { ease, dur } from '../lib/motion'

// Cinema-style popup for one video: the player fills the frame and starts at once
// (the click that opened it counts as the user gesture browsers ask for). Arrow keys
// or the buttons step through the other videos of the same category.
export default function VideoLightbox({ items, start = 0, onClose }) {
  const { t } = useLang()
  const ref = useRef(null)
  const videos = items.filter((it) => toEmbed(it.url))
  const [i, setI] = useState(() => Math.max(0, videos.indexOf(items[start])))
  const item = videos[i]
  const embed = toEmbed(item.url)
  const step = (d) => setI((n) => (n + d + videos.length) % videos.length)

  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }
  const nav = 'grid size-12 place-items-center rounded-full border border-paper/20 text-paper transition-colors hover:border-royal hover:bg-royal disabled:opacity-30'

  return (
    <dialog
      ref={ref}
      aria-label={item.title}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-3 backdrop:bg-[#0c0906]/90 backdrop:backdrop-blur-sm md:p-8"
    >
      <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-4" onClick={(e) => e.target === e.currentTarget && ref.current.close()}>
        <div className="flex items-center justify-between gap-4 text-paper">
          <p className="min-w-0 truncate text-lg font-semibold md:text-xl">{item.title}</p>
          <button type="button" autoFocus onClick={() => ref.current.close()} aria-label={t('close')} className={nav}>
            <CloseIcon />
          </button>
        </div>

        <motion.div
          key={item.url}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: dur.base, ease }}
          className="overflow-hidden rounded-2xl bg-black shadow-[0_40px_120px_-30px_rgb(255_90_31/0.45)]"
        >
          {embed.kind === 'file' ? (
            <video src={embed.src} poster={embed.poster} controls autoPlay playsInline className="aspect-video w-full" />
          ) : (
            <iframe
              src={autoplay(embed.src)}
              title={item.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className={`w-full border-0 ${embed.kind === 'tall' ? 'mx-auto block h-[75dvh] max-w-[420px]' : 'aspect-video'}`}
            />
          )}
        </motion.div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-paper">
          <a href={embed.watch ?? item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-paper/80 hover:text-royal">
            {t('video.open')} <ExternalIcon />
          </a>
          {videos.length > 1 && (
            <div className="flex items-center gap-3">
              <span className="text-sm tabular-nums text-paper/70">{i + 1} / {videos.length}</span>
              <button type="button" onClick={() => step(-1)} aria-label={t('video.prev')} className={nav}>&larr;</button>
              <button type="button" onClick={() => step(1)} aria-label={t('video.next')} className={nav}>&rarr;</button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
