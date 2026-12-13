import { useState } from 'react'
import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import ProjectCard from '../components/ProjectCard'
import ProjectDialog from '../components/ProjectDialog'
import { useLang } from '../i18n/context'

// One list per kind: `apps` (web, mobile, information systems) and `games`.
// Projects are sorted by `kind` in data/projects.js; anything without kind is an app.
export default function Projects({ kind = 'apps' }) {
  const { t, c: { projects } } = useLang()
  const [open, setOpen] = useState(null)
  const list = projects.filter((p) => (kind === 'games' ? p.kind === 'game' : p.kind !== 'game'))

  return (
    <section id={kind === 'games' ? 'games' : 'projects'} className="relative py-32">
      <div aria-hidden="true" className="glow-ember pointer-events-none absolute inset-x-0 top-0 h-[40rem]" />
      <div className="wrap relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading title={t(`${kind}.title`)} />
          <Reveal className="max-w-sm text-body">{t(`${kind}.intro`)}</Reveal>
        </div>
        <ol className="mt-14">
          {list.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} total={list.length} onOpen={setOpen} />
          ))}
        </ol>
      </div>
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
