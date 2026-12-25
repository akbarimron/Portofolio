import { useState } from 'react'
import PageHero from '../components/PageHero'
import WorkDialog from '../components/WorkDialog'
import VideoLightbox from '../components/VideoLightbox'
import Reel from '../sections/works/Reel'
import MotionPath from '../sections/works/MotionPath'
import PopUps from '../sections/works/PopUps'
import Pinboard from '../sections/works/Pinboard'
import { toEmbed } from '../lib/embed'
import { useLang } from '../i18n/context'

const SCENES = [['cinematic', Reel], ['motion', MotionPath], ['model3d', PopUps], ['design', Pinboard]]

// /karya: every kind of creative work in its own scene. A video opens straight into the playing
// lightbox; a design, or a 3D work with renders, opens a dialog with all of its pictures.
export default function WorksPage() {
  const { t, c: { creative } } = useLang()
  const [open, setOpen] = useState(null) // { id, index }
  const items = open && creative.find((c) => c.id === open.id).items
  const film = open && toEmbed(items[open.index].url) && !items[open.index].previews

  return (
    <>
      <PageHero
        title={t('worksPage.title')}
        intro={t('worksPage.intro')}
        label={t('page.jump')}
        jumps={SCENES.map(([id]) => ({ id: `works-${id}`, label: t(`works.${id}`) }))}
      />
      {SCENES.map(([id, Scene]) => <Scene key={id} cat={creative.find((c) => c.id === id)} onOpen={(index) => setOpen({ id, index })} />)}
      {open && (film
        ? <VideoLightbox items={items} start={open.index} onClose={() => setOpen(null)} />
        : <WorkDialog items={items} start={open.index} onClose={() => setOpen(null)} />)}
    </>
  )
}
