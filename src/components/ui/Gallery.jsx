import { useState } from 'react'
import SafeImage from './SafeImage'
import { ExternalIcon } from './Icons'
import { images } from '../../data/images'
import { useLang } from '../../i18n/context'

const srcOf = (w) => w.src ?? images[w.image]

const VIDEO_ALLOW = 'autoplay; accelerometer; encrypted-media; picture-in-picture; fullscreen'

// Only the selected item is rendered, so a video starts only when the visitor picks it.
function Viewer({ work }) {
  const [tall, setTall] = useState(false)
  const box = 'aspect-video w-full rounded-[4px] bg-ink-deep'
  if (work.type === 'video') {
    return <iframe src={work.embed} title={work.title} allow={VIDEO_ALLOW} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className={box} />
  }
  if (work.type === 'file') return <video src={work.src} poster={work.poster} controls playsInline preload="metadata" className={box} />
  return (
    <SafeImage
      src={srcOf(work)}
      alt={work.title}
      onReady={(el) => setTall(el.naturalHeight > el.naturalWidth)}
      className={`wipe-in w-full rounded-[4px] bg-ice ${tall ? 'h-[min(68svh,46rem)]' : 'aspect-video'}`}
      imgClassName="object-contain"
    />
  )
}

function Thumb({ work }) {
  const { t } = useLang()
  if (work.poster) {
    return (
      <span className="relative block h-full w-full">
        <SafeImage src={work.poster} alt="" className="h-full w-full" />
        <span className="absolute inset-x-0 bottom-0 block bg-ink-deep/85 py-0.5 text-center text-[0.9rem] font-medium text-paper">{t('gallery.video')}</span>
      </span>
    )
  }
  if (work.type === 'image' || work.image || work.src) return <SafeImage src={srcOf(work)} alt="" className="h-full w-full" />
  return <span className="grid h-full w-full place-items-center bg-ink px-1 text-center text-[0.9rem] text-paper">{work.label ?? t('gallery.media')}</span>
}

const isImage = (w) => (!w.type || w.type === 'image') && !!srcOf(w)

// Large preview plus a row of thumbnails. Shared by the work, project and detail dialogs.
// `zoomable` adds a full-size link under a picture, for documents whose
// small print is unreadable at dialog size, such as certificates.
export default function Gallery({ works, index, onSelect, zoomable = false }) {
  const { t } = useLang()
  const work = works[index]
  return (
    <div className="min-w-0">
      <Viewer key={index} work={work} />
      <p className="mt-3 font-medium leading-snug">{work.title}</p>
      {zoomable && isImage(work) && (
        <a href={srcOf(work)} target="_blank" rel="noreferrer" className="textlink press text-royal hover:text-ink">
          {t('gallery.full')} <ExternalIcon />
        </a>
      )}
      {works.length > 1 && (
        <ul className="mt-4 flex gap-2 overflow-x-auto p-1 pb-3" aria-label={t('gallery.pick')}>
          {works.map((w, i) => (
            <li key={w.title + i} className="shrink-0">
              <button
                type="button"
                aria-current={i === index}
                aria-label={w.title}
                onClick={() => onSelect(i)}
                className={`press block h-[4.5rem] w-[7.5rem] overflow-hidden rounded-[4px] border-4 ${i === index ? 'border-royal' : 'border-transparent hover:border-ink'}`}
              >
                <Thumb work={w} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
