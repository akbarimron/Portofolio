import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import Heavy from '../components/ui/Heavy'
import Link from '../components/ui/Link'
import Reveal from '../components/ui/Reveal'
import SafeImage from '../components/ui/SafeImage'
import PostScene from '../components/blog/PostScene'
import { PostRows, formatDate } from './BlogPage'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { at } from '../lib/motion'
import { routes } from '../lib/router'

function Block({ b }) {
  if (b.p) return <Reveal as="p" className="text-xl leading-relaxed md:text-[1.4rem] md:leading-relaxed">{b.p}</Reveal>
  if (b.list) {
    return (
      <ul className="border-b-2 border-mist">
        {b.list.map((it, i) => <Reveal as="li" kind="slideRight" delay={at(i)} key={it} className="border-t-2 border-mist py-5 text-lg leading-relaxed md:text-xl md:leading-relaxed">{it}</Reveal>)}
      </ul>
    )
  }
  if (b.code) return <pre className="on-dark overflow-x-auto rounded-[4px] bg-ink p-5 leading-relaxed text-paper" tabIndex={0}><code>{b.code}</code></pre>
  if (b.image) {
    return (
      <figure>
        <Reveal kind="wipe"><SafeImage src={images[b.image]} alt="" className="w-full" imgClassName="h-auto w-full" /></Reveal>
        {b.caption && <figcaption className="mt-3 leading-relaxed text-body">{b.caption}</figcaption>}
      </figure>
    )
  }
  return null
}

// The post's drawing, as wide as the screen: scrolling past it plays it.
function Cover({ post }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'end 0.35'] })
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const live = useTransform(eased, [0.1, 0.95], [0, 1])
  const done = useMotionValue(1)
  return (
    <figure ref={ref} className="mt-12 md:mt-16">
      <div className="bg-canvas"><PostScene name={post.scene} progress={reduce ? done : live} className="block h-[62svh] min-h-[20rem] w-full md:h-[84svh]" /></div>
      <figcaption className="wrap mt-4 text-body"><span className="block max-w-[40rem] leading-relaxed">{post.caption}</span></figcaption>
    </figure>
  )
}

// a heading and everything under it, up to the next heading
const split = (body) => body.reduce((out, b) => { if (b.h || !out.length) out.push({ h: b.h, blocks: b.h ? [] : [b] }); else out.at(-1).blocks.push(b); return out }, [])

// /blog/<slug>. Unknown slugs get a short message and a way back.
export default function BlogPostPage({ slug }) {
  const { t, lang, c: { posts } } = useLang()
  const post = posts.find((p) => p.id === slug)
  const read = useRef(null)
  const { scrollYProgress } = useScroll({ target: read, offset: ['start start', 'end end'] })

  useEffect(() => {
    document.title = `${post ? post.title : t('blog.title')} | Muhamad Akbar Imron`
  }, [post, t])

  const back = <Link to={routes.blog} className="textlink press text-lg hover:text-royal">{t('blog.back')}</Link>

  if (!post) {
    return (
      <section ref={read} className="wrap flex min-h-[70svh] flex-col items-start justify-center gap-6 py-32">
        <h1 className="max-w-[14ch] text-[clamp(2.4rem,6vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">{t('blog.missing')}</h1>
        {back}
      </section>
    )
  }

  return (
    <>
      {/* the bar again: how much of the post is behind you */}
      <motion.span aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-1.5 origin-left bg-royal" style={{ scaleX: scrollYProgress }} />
      <article ref={read} className="pb-24 md:pb-32">
        <header className="wrap pt-28 md:pt-36">
          {back}
          <Heavy as="h1" text={post.title} offset={['start 1.1', 'start 0.12']} from={650} to={850} className="mt-4 max-w-[17ch] text-[clamp(2.5rem,7.2vw,7rem)] leading-[0.95] tracking-[-0.04em]" />
          <div className="mt-8 grid gap-x-10 gap-y-3 md:mt-12 md:grid-cols-12">
            <p className="text-body md:col-span-4"><time dateTime={post.date}>{formatDate(post.date, lang)}</time>.<br />{post.tags.join(', ')}</p>
            <p className="text-xl leading-relaxed md:col-span-7 md:text-2xl md:leading-relaxed">{post.summary}</p>
          </div>
        </header>
        <Cover post={post} />
        <div className="wrap mt-16 space-y-20 md:mt-24 md:space-y-28">
          {split(post.body).map((s, i) => (
            <section key={i} className="grid gap-x-10 gap-y-6 md:grid-cols-12">
              <div className="md:col-span-4">
                {s.h && <Heavy text={s.h} className="text-[clamp(1.9rem,3.1vw,3rem)] leading-[1.02] tracking-[-0.03em] md:sticky md:top-24" />}
              </div>
              <div className="space-y-8 md:col-span-7">{s.blocks.map((b, k) => <Block key={k} b={b} />)}</div>
            </section>
          ))}
        </div>
      </article>
      <section className="bg-surface py-20 md:py-28">
        <div className="wrap">
          <h2 className="mb-8 text-xl font-bold">{t('blog.more')}</h2>
          <PostRows posts={posts.filter((p) => p.id !== post.id).slice(0, 3)} />
        </div>
      </section>
    </>
  )
}
