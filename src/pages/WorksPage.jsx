import { useState } from 'react'
import PageHero from '../components/PageHero'
import CreativeCategory from '../sections/CreativeCategory'
import CreativeDialog from '../components/CreativeDialog'
import VideoLightbox from '../components/VideoLightbox'
import { toEmbed } from '../lib/embed'
import { useLang } from '../i18n/context'

// /karya: every kind of creative work in its own section (video, motion, 3D, design).
// A video opens straight into the playing lightbox; a design opens the picture gallery.
export default function WorksPage() {
  const { t, c: { creative } } = useLang()
  const [open, setOpen] = useState(null) // { id, index }

  return (
    <>
      <PageHero
        title={t('worksPage.title')}
        intro={t('worksPage.intro')}
        jumps={creative.map((c) => ({ id: `works-${c.id}`, label: t(`works.${c.id}`) }))}
      />
      {creative.map((c) => (
        <CreativeCategory key={c.id} cat={c} onOpen={(id, index) => setOpen({ id, index })} />
      ))}
      {open && (() => {
        const cat = creative.find((c) => c.id === open.id)
        return toEmbed(cat.items[open.index].url)
          ? <VideoLightbox items={cat.items} start={open.index} onClose={() => setOpen(null)} />
          : <CreativeDialog categories={creative} initialId={open.id} initialIndex={open.index} onClose={() => setOpen(null)} />
      })()}
    </>
  )
}
