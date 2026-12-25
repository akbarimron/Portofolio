import { useState } from 'react'
import Modal, { actionCls } from './ui/Modal'
import Gallery from './ui/Gallery'
import { Facts, Points } from './ui/Facts'
import { ExternalIcon } from './ui/Icons'
import { useLang } from '../i18n/context'

// Detail pop-up for an organisation role, an assistantship or an award.
// `detail` comes from data/details.js.
export default function DetailDialog({ title, subtitle, detail, onClose }) {
  const { t } = useLang()
  const [index, setIndex] = useState(0)
  const proofs = detail.proofs ?? []
  const links = detail.links ?? []

  const onKeyDown = (e) => {
    if (proofs.length < 2) return
    if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % proofs.length)
    if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + proofs.length) % proofs.length)
  }

  return (
    <Modal
      wide
      title={title}
      subtitle={subtitle}
      onClose={onClose}
      onKeyDown={onKeyDown}
      actions={links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={actionCls}>
          {l.label} <ExternalIcon />
        </a>
      ))}
    >
      <div className="overflow-y-auto p-5 md:p-7">
        <div className={`grid grid-cols-1 gap-x-10 gap-y-8 ${proofs.length ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]' : ''}`}>
          <div className="order-2 min-w-0 lg:order-1">
            {detail.paragraphs.map((p) => <p key={p} className="mb-3 max-w-2xl text-lg leading-relaxed text-body">{p}</p>)}
            {detail.points?.length > 0 && <Points title={t('detail.points')} items={detail.points} />}
            <Facts facts={detail.facts} />
          </div>

          {proofs.length > 0 && (
            <div className="order-1 min-w-0 lg:order-2">
              <Gallery works={proofs} index={index} onSelect={setIndex} zoomable />
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
