import { useState } from 'react'
import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import ProjectTile from '../components/ProjectTile'
import ProjectDialog from '../components/ProjectDialog'
import { useLang } from '../i18n/context'
import { at } from '../lib/motion'

// Bento grid so a whole category fits in about one screen: the first project is the
// big tile, the next two stand beside it, the rest share the row below. On phones the
// tiles become a sideways swipe instead of a long column.
// `kind`: 'apps' (web, mobile, information systems) or 'games' (projects with kind: 'game').
const spans = (i, n) => {
  if (i === 0) return 'lg:col-span-4 lg:row-span-2'
  if (i < 3) return 'lg:col-span-2'
  const rest = n - 3
  return rest === 1 ? 'lg:col-span-6' : rest === 2 ? 'lg:col-span-3' : 'lg:col-span-2'
}

export default function Projects({ kind = 'apps' }) {
  const { t, c: { projects } } = useLang()
  const [open, setOpen] = useState(null)
  const list = projects.filter((p) => (kind === 'games' ? p.kind === 'game' : p.kind !== 'game'))

  return (
    <section id={kind === 'games' ? 'games' : 'projects'} className="relative py-24">
      <div aria-hidden="true" className="glow-ember pointer-events-none absolute inset-x-0 top-0 h-[32rem]" />
      <div className="wrap relative">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading title={t(`${kind}.title`)} />
          <Reveal className="max-w-sm text-body">{t(`${kind}.intro`)}</Reveal>
        </div>
        <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:auto-rows-[15.5rem] lg:grid-cols-6">
          {list.map((p, i) => (
            <Reveal
              as="li"
              key={p.id}
              delay={at(i)}
              className={`h-[26rem] w-[85%] shrink-0 snap-center md:h-72 md:w-auto lg:h-auto ${i === 0 ? 'md:col-span-2 md:h-[28rem]' : ''} ${spans(i, list.length)}`}
            >
              <ProjectTile project={p} big={i === 0} onOpen={setOpen} className="h-full" />
            </Reveal>
          ))}
        </ul>
      </div>
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
