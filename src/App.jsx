import { useEffect } from 'react'
import { useLang } from './i18n/context'
import ScrollProgress from './components/ui/ScrollProgress'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Contact from './sections/Contact'
import HomePage from './pages/HomePage'
import WorksPage from './pages/WorksPage'
import CollegePage from './pages/CollegePage'
import BlogPage from './pages/BlogPage'
import BlogPostPage from './pages/BlogPostPage'
import IntroVideo from './components/IntroVideo'
import { postSlug, routes, scrollToHash, usePath } from './lib/router'

const pages = { [routes.home]: HomePage, [routes.works]: WorksPage, [routes.college]: CollegePage, [routes.blog]: BlogPage }
const titles = { [routes.home]: null, [routes.works]: 'nav.works', [routes.college]: 'nav.college', [routes.blog]: 'nav.blog' }

export default function App() {
  const { t } = useLang()
  const path = usePath()
  const slug = postSlug(path)
  const Page = pages[path]

  useEffect(() => {
    if (slug) return // the post page sets its own title
    const key = titles[path]
    document.title = key ? `${t(key)} | Muhamad Akbar Imron` : 'Muhamad Akbar Imron | Portofolio'
  }, [path, slug, t])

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
      <IntroVideo />
      <ScrollProgress />
      <Navbar />
      <main id="main" key={path}>
        {slug ? <BlogPostPage slug={slug} /> : <Page />}
        <Contact />
      </main>
      <Footer />
    </>
  )
}
