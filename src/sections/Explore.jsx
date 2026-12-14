import Link from '../components/ui/Link'
import SafeImage from '../components/ui/SafeImage'
import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import Tilt from '../components/ui/Tilt'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { coverOf } from '../data/covers'
import { routes } from '../lib/router'

// Two doors out of the home page: creative work and college life each have their own page.
export default function Explore() {
  const { t, c: { creative, awards, experience } } = useLang()
  const works = creative.reduce((n, c) => n + c.items.length, 0)
  const doors = [
    {
      to: routes.works,
      title: t('nav.works'),
      text: t('explore.works'),
      meta: t('explore.worksMeta', { n: `${works}+` }),
      pics: creative.slice(0, 3).map((c) => coverOf(c.id)?.src).filter(Boolean),
    },
    {
      to: routes.college,
      title: t('nav.college'),
      text: t('explore.college'),
      meta: t('explore.collegeMeta', { a: awards.length + 1, r: experience.length }),
      pics: [images['award-impact-trophy'], images['award-impact-ceremony'], images['basdat-asisten']].filter(Boolean),
    },
  ]

  return (
    <section id="explore" className="border-t border-mist py-28">
      <div className="wrap">
        <SectionHeading title={t('explore.title')} />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {doors.map((d, i) => (
            <Reveal key={d.to} delay={i * 0.08}>
              <Tilt max={6} className="group h-full rounded-3xl">
                <div className="relative flex h-full min-h-[30rem] flex-col justify-end overflow-hidden rounded-3xl border border-mist bg-ink-deep p-8 md:p-10">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-1 opacity-70 transition-opacity duration-500 group-hover:opacity-90">
                    {d.pics.map((src) => (
                      <SafeImage key={src} src={src} alt="" className="h-full" imgClassName="transition-transform duration-700 ease-emph group-hover:scale-110" />
                    ))}
                  </div>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-deep via-ink-deep/75 to-ink-deep/20" />
                  <div className="pointer-events-none relative">
                    <p className="text-sm font-medium text-paper/80">{d.meta}</p>
                    <h3 className="mt-2 text-4xl font-bold tracking-tight text-paper md:text-5xl">{d.title}</h3>
                    <p className="mt-4 max-w-md leading-relaxed text-paper/80">{d.text}</p>
                    <p className="mt-6 inline-flex items-center gap-2 font-semibold text-[#ff8a5c]">
                      {t('explore.open')} <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
                    </p>
                  </div>
                  <Link to={d.to} aria-label={`${t('explore.open')}: ${d.title}`} className="absolute inset-0 z-30 rounded-3xl" />
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
