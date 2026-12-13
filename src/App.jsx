import { useEffect } from 'react'
import { useLang } from './i18n/context'
import ScrollProgress from './components/ui/ScrollProgress'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Contact from './sections/Contact'
import HomePage from './pages/HomePage'
import WorksPage from './pages/WorksPage'
import CollegePage from './pages/CollegePage'
import { routes, scrollToHash, usePath } from './lib/router'

const pages = { [routes.home]: HomePage, [routes.works]: WorksPage, [routes.college]: CollegePage }
const titles = { [routes.home]: null, [routes.works]: 'nav.works', [routes.college]: 'nav.college' }

export default function App() {
  const { t } = useLang()
  const path = usePath()
  const Page = pages[path]

  useEffect(() => {
    const key = titles[path]
    document.title = key ? `${t(key)} | Muhamad Akbar Imron` : 'Muhamad Akbar Imron | Portofolio'
  }, [path, t])

  // a shared link such as /kuliah#honors: scroll once the page has rendered the section
  useEffect(() => {
    if (window.location.hash) scrollToHash(window.location.hash)
  }, [])

  return (
    <>
      <a
        href="#main"
        className="fixed left-3 top-3 z-[70] -translate-y-20 rounded-lg bg-ink px-4 py-3 text-canvas focus-visible:translate-y-0"
      >
        {t('skip')}
      </a>
      <ScrollProgress />
      <Navbar />
      <main id="main" key={path}>
        <Page />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
