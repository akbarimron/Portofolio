import PageHero from '../components/PageHero'
import Academic from '../sections/Academic'
import Experience from '../sections/Experience'
import Honors from '../sections/Honors'
import Research from '../sections/Research'
import { useLang } from '../i18n/context'

// /kuliah: everything about university life, apart from the work itself.
export default function CollegePage() {
  const { t } = useLang()
  const jumps = ['academic', 'experience', 'honors', 'research'].map((id) => ({ id, label: t(`nav.${id}`) }))

  return (
    <>
      <PageHero title={t('collegePage.title')} intro={t('collegePage.intro')} label={t('page.jump')} jumps={jumps} />
      <Academic />
      <Experience />
      <Honors />
      <Research />
    </>
  )
}
