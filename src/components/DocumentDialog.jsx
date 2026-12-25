import Modal, { actionCls } from './ui/Modal'
import { ExternalIcon } from './ui/Icons'
import SafeImage from './ui/SafeImage'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

// PDF preview. A desktop browser renders the file itself; phones show nothing or only the first
// page inside a frame, so there the pages come as pictures.
export default function DocumentDialog({ doc, onClose }) {
  const { t } = useLang()
  const inline = navigator.pdfViewerEnabled !== false && window.matchMedia('(min-width: 768px)').matches

  return (
    <Modal
      wide
      title={doc.title}
      subtitle={t('docs.dialog')}
      onClose={onClose}
      actions={
        <>
          <a href={doc.file} target="_blank" rel="noreferrer" className={actionCls}>{t('docs.newTab')} <ExternalIcon /></a>
          <a href={doc.file} download={doc.download} className={actionCls}>{t('docs.get')}</a>
        </>
      }
    >
      {inline ? (
        <iframe src={`${doc.file}#view=FitH`} title={t('docs.iframe', { title: doc.title })} className="h-[75dvh] w-full bg-ice" />
      ) : (
        <ol className="grid gap-3 overflow-y-auto bg-mist p-3 md:gap-6 md:p-7">
          {doc.pages.map((key, i) => (
            <li key={key}>
              <SafeImage src={images[key]} alt={t('docs.page', { n: i + 1, title: doc.title })} className={`w-full bg-surface ${doc.pages.length > 1 ? 'aspect-[1000/706]' : 'aspect-[1000/1415]'}`} />
            </li>
          ))}
        </ol>
      )}
    </Modal>
  )
}
