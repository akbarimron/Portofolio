import PageHero from '../components/PageHero'
import Reveal from '../components/ui/Reveal'
import Link from '../components/ui/Link'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { at } from '../lib/motion'

export const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// One row per post: cover, date, title, one-line summary. The whole row is the link.
export function PostList({ posts, className = '' }) {
  const { t, lang } = useLang()
  return (
    <ul className={`border-t border-mist ${className}`}>
      {posts.map((p, i) => (
        <Reveal as="li" key={p.id} delay={at(i)} className="border-b border-mist">
          <Link to={`/blog/${p.id}`} className="group grid gap-5 py-8 md:grid-cols-[18rem_1fr] md:gap-10">
            <img
              src={images[p.cover]}
              alt=""
              loading="lazy"
              className="aspect-[16/10] w-full rounded-2xl border border-mist bg-canvas object-cover transition-opacity group-hover:opacity-85"
            />
            <div className="self-center">
              <p className="text-sm text-hint">
                <time dateTime={p.date}>{formatDate(p.date, lang)}</time>
                <span aria-hidden="true"> · </span>
                {p.tags.join(', ')}
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-ink transition-colors group-hover:text-royal md:text-3xl">{p.title}</h2>
              <p className="mt-3 max-w-2xl leading-relaxed text-body">{p.summary}</p>
              <p className="mt-4 text-sm font-semibold text-royal">{t('blog.read')} <span aria-hidden="true">&rarr;</span></p>
            </div>
          </Link>
        </Reveal>
      ))}
    </ul>
  )
}

// /blog: notes on the tools I use, newest first.
export default function BlogPage() {
  const { t, c: { posts } } = useLang()
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <>
      <PageHero title={t('blog.title')} intro={t('blog.intro')} />
      <section className="pb-24">
        <div className="wrap">
          <PostList posts={sorted} />
        </div>
      </section>
    </>
  )
}
