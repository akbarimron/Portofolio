import { useEffect } from 'react'
import Link from '../components/ui/Link'
import { PostList, formatDate } from './BlogPage'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { routes } from '../lib/router'

function Block({ b }) {
  if (b.h) return <h2 className="mt-12 text-2xl font-semibold tracking-tight text-ink md:text-3xl">{b.h}</h2>
  if (b.p) return <p className="mt-5 text-lg leading-relaxed text-body">{b.p}</p>
  if (b.list) {
    return (
      <ul className="mt-5 space-y-2 border-l-2 border-royal pl-5 text-lg leading-relaxed text-body">
        {b.list.map((it) => <li key={it}>{it}</li>)}
      </ul>
    )
  }
  if (b.code) {
    return (
      <pre className="mt-6 overflow-x-auto rounded-xl border border-mist bg-ice p-5 text-sm leading-relaxed text-ink">
        <code>{b.code}</code>
      </pre>
    )
  }
  if (b.image) {
    return (
      <figure className="mt-8">
        <img src={images[b.image]} alt={b.caption ?? ''} loading="lazy" className="h-auto w-full rounded-2xl border border-mist bg-canvas" />
        {b.caption && <figcaption className="mt-3 text-sm leading-relaxed text-hint">{b.caption}</figcaption>}
      </figure>
    )
  }
  return null
}

// /blog/<slug>: one post as a plain reading column. Unknown slugs get a short message and a way back.
export default function BlogPostPage({ slug }) {
  const { t, lang, c: { posts } } = useLang()
  const post = posts.find((p) => p.id === slug)

  useEffect(() => {
    document.title = `${post ? post.title : t('blog.title')} | Muhamad Akbar Imron`
  }, [post, t])

  const back = (
    <Link to={routes.blog} className="inline-flex min-h-11 items-center gap-2 text-body transition-colors hover:text-ink">
      <span aria-hidden="true">&larr;</span> {t('blog.back')}
    </Link>
  )

  if (!post) {
    return (
      <section className="wrap min-h-[60dvh] pb-24 pt-40">
        {back}
        <p className="mt-8 text-2xl font-semibold text-ink">{t('blog.missing')}</p>
      </section>
    )
  }

  const others = posts.filter((p) => p.id !== post.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2)

  return (
    <>
      <article className="wrap pb-20 pt-36">
        <div className="mx-auto max-w-3xl">
          {back}
          <p className="mt-8 text-sm text-hint">
            <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
            <span aria-hidden="true"> · </span>
            {post.tags.join(', ')}
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.02] tracking-tight text-ink">{post.title}</h1>
          <p className="mt-5 text-xl leading-relaxed text-body">{post.summary}</p>
          {post.body.map((b, i) => <Block key={i} b={b} />)}
        </div>
      </article>
      <section className="border-t border-mist py-20">
        <div className="wrap">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">{t('blog.more')}</h2>
          <PostList posts={others} className="mt-8" />
        </div>
      </section>
    </>
  )
}
