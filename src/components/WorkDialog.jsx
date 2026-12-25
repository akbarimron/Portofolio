import { useRef, useState } from 'react'
import Modal, { actionCls } from './ui/Modal'
import Gallery from './ui/Gallery'
import { ExternalIcon } from './ui/Icons'
import { autoplay, toEmbed } from '../lib/embed'
import { posterOf } from '../lib/poster'
import { useLang } from '../i18n/context'

// Everything that belongs to one work: its video first, then its renders or sheets.
const mediaOf = (item) => {
  const v = toEmbed(item.url)
  return [
    ...(v ? [v.kind === 'file' ? { type: 'file', src: v.src, poster: v.poster, title: item.title } : { type: 'video', embed: autoplay(v.src), poster: posterOf(item).src, title: item.title }] : []),
    ...(item.previews ?? []).map((image, i) => ({ image, title: `${item.title}, render ${i + 1}` })),
    ...(item.tabs ?? (v ? [] : [{ image: item.image, label: item.title }])).map((s) => ({ image: s.image, title: s.label })),
  ]
}

// A design, or a 3D work with renders. Arrow keys and the two buttons step through the category.
export default function WorkDialog({ items, start = 0, onClose }) {
  const { t } = useLang()
  const [i, setI] = useState(start)
  const [shot, setShot] = useState(0)
  const item = items[i]
  const body = useRef(null)
  const step = (d) => { setI((n) => (n + d + items.length) % items.length); setShot(0); body.current.scrollTop = 0 }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }

  return (
    <Modal
      wide
      title={item.title}
      subtitle={t('work.of', { i: i + 1, n: items.length })}
      onClose={onClose}
      onKeyDown={onKeyDown}
      actions={/^https/.test(item.url ?? '') && <a href={item.url} target="_blank" rel="noreferrer" className={actionCls}>{t('video.open')} <ExternalIcon /></a>}
    >
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto p-5 md:p-7">
        <Gallery key={i} works={mediaOf(item)} index={shot} onSelect={setShot} zoomable />
      </div>
      <div className="flex gap-3 border-t-2 border-mist px-5 py-4 md:px-7">
        <button type="button" onClick={() => step(-1)} className="btn press bg-ink px-4 text-paper hover:bg-royal max-sm:flex-1 md:px-6">{t('work.prev')}</button>
        <button type="button" onClick={() => step(1)} className="btn press bg-ink px-4 text-paper hover:bg-royal max-sm:flex-1 md:px-6">{t('work.next')}</button>
      </div>
    </Modal>
  )
}
