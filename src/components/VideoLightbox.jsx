import { useEffect, useRef, useState } from 'react'
import { CloseIcon, ExternalIcon } from './ui/Icons'
import { autoplay, toEmbed } from '../lib/embed'
import { useLang } from '../i18n/context'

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
  const btn = 'btn press bg-paper text-ink hover:bg-royal hover:text-surface'

  return (
    <dialog
      ref={ref}
      aria-label={item.title}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="on-dark m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-3 backdrop:bg-ink-deep/95 md:p-8"
    >
      <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-4" onClick={(e) => e.target === e.currentTarget && ref.current.close()}>
        <div className="flex items-end justify-between gap-4 text-paper">
          <p key={item.url} className="wipe-text min-w-0 text-[clamp(1.4rem,2.6vw,2.4rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">{item.title}</p>
          <button type="button" autoFocus onClick={() => ref.current.close()} aria-label={t('close')} className="press grid size-12 shrink-0 place-items-center rounded-[4px] bg-paper text-ink hover:bg-royal hover:text-surface">
            <CloseIcon />
          </button>
        </div>

        <div key={i} className="wipe-in overflow-hidden rounded-b-[4px] border-t-[14px] border-royal bg-black">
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-paper">
          <a href={embed.watch ?? item.url} target="_blank" rel="noreferrer" className="textlink press hover:text-surface">
            {t('video.open')} <ExternalIcon />
          </a>
          {videos.length > 1 && (
            <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
              <span className="tabular-nums max-sm:w-full">{t('work.of', { i: i + 1, n: videos.length })}</span>
              <button type="button" onClick={() => step(-1)} className={`${btn} max-sm:flex-1 max-sm:px-3`}>{t('video.prev')}</button>
              <button type="button" onClick={() => step(1)} className={`${btn} max-sm:flex-1 max-sm:px-3`}>{t('video.next')}</button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
