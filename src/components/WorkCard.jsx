import SafeImage from './ui/SafeImage'
import Tilt from './ui/Tilt'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { thumbOf } from '../data/covers'
import { toEmbed } from '../lib/embed'

const ytId = (url) => toEmbed(url)?.poster?.match(/\/vi\/([\w-]+)\//)?.[1]

// One creative work: its thumbnail (YouTube poster for videos, the picture itself for
// designs) on a card that tilts toward the pointer. Clicking opens the gallery on this work.
export default function WorkCard({ cat, item, index, onOpen }) {
  const { t } = useLang()
  const id = item.url && ytId(item.url)
  const src = id ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : images[thumbOf(cat, item, index)]
  const fallback = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined
  const video = !!item.url

  return (
    <div>
      <Tilt className="group rounded-2xl">
        <button
          type="button"
          onClick={() => onOpen(index)}
          aria-label={t(video ? 'work.play' : 'work.view', { title: item.title })}
          className="relative block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl border border-mist bg-ink-deep text-left"
        >
          <SafeImage src={src} fallback={fallback} alt="" className="pointer-events-none absolute inset-0" imgClassName="transition-transform duration-700 ease-emph group-hover:scale-[1.06]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-deep/90 via-ink-deep/10 to-transparent" />
          {video && (
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/85 text-ink backdrop-blur-md transition-[background-color,transform] duration-300 group-hover:scale-110 group-hover:bg-royal group-hover:text-canvas">
              <svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
            </span>
          )}
          <span className="pointer-events-none absolute inset-x-4 bottom-3 block font-medium leading-snug text-paper">{item.title}</span>
        </button>
      </Tilt>
      {item.highlight && <p className="mt-2 text-sm font-medium text-royal">{t('creative.highlight')}</p>}
    </div>
  )
}
