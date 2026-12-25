import { Suspense, lazy, useEffect } from 'react'
import { useLang } from './i18n/context'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Contact from './sections/Contact'
import HomePage from './pages/HomePage'
import IntroVideo from './components/IntroVideo'
import { postSlug, routes, scrollToHash, usePath } from './lib/router'

// The home page ships with the first download. The others are fetched when opened, and quietly in
// the background once the visitor has settled, so a click on the menu does not wait.
const load = {
  works: () => import('./pages/WorksPage'),
  college: () => import('./pages/CollegePage'),
  blog: () => import('./pages/BlogPage'),
  post: () => import('./pages/BlogPostPage'),
  gym: () => import('./pages/GymPage'),
}
const WorksPage = lazy(load.works), CollegePage = lazy(load.college), BlogPage = lazy(load.blog)
const BlogPostPage = lazy(load.post), GymPage = lazy(load.gym)

const pages = { [routes.home]: HomePage, [routes.works]: WorksPage, [routes.college]: CollegePage, [routes.blog]: BlogPage, [routes.gym]: GymPage }
const titles = { [routes.home]: null, [routes.works]: 'nav.works', [routes.college]: 'nav.college', [routes.blog]: 'nav.blog', [routes.gym]: 'nav.gym' }

export default function App() {
  const { t } = useLang()
  const path = usePath()
  const slug = postSlug(path)
  const Page = pages[path]

  useEffect(() => {
    if (slug) return // the post page sets its own title
    const key = titles[path]
    document.title = key ? `${t(key)} | Muhamad Akbar Imron` : t('meta.title')
  }, [path, slug, t])

  // a shared link such as /kuliah#honors: scroll once the page has rendered the section
  useEffect(() => {
    if (window.location.hash) scrollToHash(window.location.hash)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => Object.values(load).forEach((f) => f().catch(() => {})), 6000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <a
        href="#main"
        className="fixed left-3 top-3 z-[70] -translate-y-24 rounded-[4px] bg-ink px-4 py-3 text-canvas focus-visible:translate-y-0"
      >
        {t('skip')}
      </a>
      <IntroVideo />
      <Navbar />
      <main id="main" key={path}>
        <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
          {slug ? <BlogPostPage slug={slug} /> : <Page />}
          <Contact />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
