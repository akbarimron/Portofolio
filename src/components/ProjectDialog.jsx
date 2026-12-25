import { useState } from 'react'
import Modal, { actionCls } from './ui/Modal'
import Gallery from './ui/Gallery'
import { Facts, Points } from './ui/Facts'
import { ExternalIcon } from './ui/Icons'
import { useLang } from '../i18n/context'

// Preview of one project: media on the left; role, description, highlights and
// technology on the right. Arrow keys step through the media.
export default function ProjectDialog({ project: p, onClose }) {
  const { t } = useLang()
  const [index, setIndex] = useState(0)
  const works = p.shots ?? [{ type: 'image', image: p.image, title: p.title }]
  const links = p.links ?? []

  const onKeyDown = (e) => {
    if (works.length < 2) return
    if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % works.length)
    if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + works.length) % works.length)
  }

  return (
    <Modal
      wide
      title={p.title}
      subtitle={[p.role, p.period].filter(Boolean).join('. ')}
      onClose={onClose}
      onKeyDown={onKeyDown}
      actions={links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={actionCls}>
          {l.label} <ExternalIcon />
        </a>
      ))}
    >
      <div className="overflow-y-auto p-5 md:p-7">
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <Gallery works={works} index={index} onSelect={setIndex} zoomable />
          <div className="min-w-0">
            <p className="text-lg leading-relaxed text-body">{p.text}</p>
            {p.highlights && <Points title={t('project.did')} items={p.highlights} />}
            <h4 className="mt-8 text-lg font-bold">{t('project.tech')}</h4>
            <Facts facts={p.stackGroups ?? { [t('project.tech')]: p.stack ?? [] }} className="!mt-3" />
          </div>
        </div>
      </div>
    </Modal>
  )
}
