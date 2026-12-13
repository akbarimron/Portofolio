import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import WorkCard from '../components/WorkCard'
import { useLang } from '../i18n/context'
import { at } from '../lib/motion'

// One category of creative work as its own section on /karya.
export default function CreativeCategory({ cat, onOpen }) {
  const { t } = useLang()

  return (
    <section id={`works-${cat.id}`} className="border-t border-mist py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading title={t(`works.${cat.id}`)} />
          </div>
          <Reveal className="text-body lg:col-span-5">
            <p className="leading-relaxed">{cat.text}</p>
            <p className="mt-2 text-sm font-medium text-sky">{t('creative.count', { n: `${cat.items.length}${cat.more ? '+' : ''}` })}</p>
          </Reveal>
        </div>
        <ul className="mt-12 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {cat.items.map((it, i) => (
            <Reveal as="li" key={it.title} delay={at(i % 3)}>
              <WorkCard cat={cat} item={it} index={i} onOpen={(idx) => onOpen(cat.id, idx)} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
