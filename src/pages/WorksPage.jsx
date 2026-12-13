import { useState } from 'react'
import PageHero from '../components/PageHero'
import CreativeCategory from '../sections/CreativeCategory'
import CreativeDialog from '../components/CreativeDialog'
import { useLang } from '../i18n/context'

// /karya: every kind of creative work in its own section (video, motion, 3D, design).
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
      {open && (
        <CreativeDialog categories={creative} initialId={open.id} initialIndex={open.index} onClose={() => setOpen(null)} />
      )}
    </>
  )
}
