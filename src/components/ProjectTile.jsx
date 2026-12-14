import SafeImage from './ui/SafeImage'
import Tilt from './ui/Tilt'
import { ExternalIcon } from './ui/Icons'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { techOf } from '../data/projects'

// One project in the bento grid: the screenshot fills the tile, the name sits on a
// dark fade at the bottom. The big tile also shows the summary and main tools.
// The whole tile opens the detail dialog; the first link stays clickable on its own.
export default function ProjectTile({ project: p, big = false, onOpen, className = '' }) {
  const { t } = useLang()
  const link = p.links?.[0]
  const count = p.shots?.length ?? 1

  return (
    <Tilt max={big ? 3 : 5} className={`group rounded-3xl ${className}`}>
      <article className="relative h-full overflow-hidden rounded-3xl border border-mist bg-ink-deep">
        <SafeImage
          src={images[p.image]}
          alt={t('project.alt', { title: p.title })}
          className="pointer-events-none absolute inset-0"
          imgClassName={`transition-transform duration-700 ease-emph group-hover:scale-[1.05] ${p.fit === 'contain' ? 'object-contain' : ''}`}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-deep via-ink-deep/55 to-transparent" />

        <div className={`pointer-events-none absolute inset-x-0 bottom-0 ${big ? 'p-7 md:p-9' : 'p-5'}`}>
          {p.role && <p className="text-sm font-medium text-[#ffb08a]">{p.role}</p>}
          <h3 className={`mt-1 font-bold leading-tight tracking-tight text-paper ${big ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{p.title}</h3>
          {big && <p className="mt-3 line-clamp-2 max-w-xl leading-relaxed text-paper/80 md:line-clamp-3">{p.text}</p>}
          {big && (
            <ul className="mt-4 hidden flex-wrap gap-2 md:flex">
              {techOf(p).slice(0, 5).map((s) => (
                <li key={s} className="rounded-md bg-paper/12 px-2.5 py-1 text-sm text-paper backdrop-blur-md">{s}</li>
              ))}
            </ul>
          )}
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-paper/90">
            {count > 1 ? t('project.viewMedia', { n: count }) : t('detail.view')}
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpen(p)}
          aria-label={t('project.open', { title: p.title, n: count })}
          className="absolute inset-0 z-30 cursor-pointer rounded-3xl"
        />
        {link && (
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="absolute right-4 top-4 z-40 inline-flex min-h-10 items-center gap-1 rounded-full bg-paper/90 px-4 text-sm font-semibold text-ink backdrop-blur-md transition-colors hover:bg-royal hover:text-paper"
          >
            {link.label} <ExternalIcon />
          </a>
        )}
      </article>
    </Tilt>
  )
}
