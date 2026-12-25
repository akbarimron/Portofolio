import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import PageHero from '../components/PageHero'
import PostScene from '../components/blog/PostScene'
import Link from '../components/ui/Link'
import useMedia from '../hooks/useMedia'
import { useLang } from '../i18n/context'

export const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// where the drawing sits on a sheet, and how it ends before it reaches the text
const AREA = { right: [0.71, 0.5, 0.56, 1], left: [0.29, 0.5, 0.56, 1], top: [0.5, 0.25, 1, 0.46] }
const MASK = {
  right: '[mask-image:linear-gradient(270deg,#000_52%,transparent_62%)]',
  left: '[mask-image:linear-gradient(90deg,#000_52%,transparent_62%)]',
  top: '[mask-image:linear-gradient(180deg,#000_42%,transparent_51%)]',
}

const newest = (posts) => [...posts].sort((a, b) => b.date.localeCompare(a.date))

// A post is a sheet as big as the screen. The next one slides over it, and the one underneath tips
// back; its drawing is built while it arrives.
function Sheet({ post, i, last }) {
  const { t, lang } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const arrive = last ? [0.12, 1] : [0.08, 0.5, 1]
  const live = useTransform(eased, arrive, last ? [0, 0.92] : [0, 0.9, 1])
  const done = useMotionValue(1)
  const scale = useTransform(scrollYProgress, [0.5, 1], [1, last ? 1 : 0.88])
  const rotateX = useTransform(scrollYProgress, [0.5, 1], [0, last ? 0 : -9])
  // written as a function on purpose: motion hands [range] opacity to a ViewTimeline, whose range is
  // another one for a target taller than the screen
  const shade = useTransform(scrollYProgress, (v) => (last ? 0 : Math.max(0, v - 0.55) * 0.62))
  const flip = i % 2 === 1
  const wide = useMedia('(min-width: 1024px)')
  const area = wide ? (flip ? AREA.left : AREA.right) : AREA.top

  return (
    <li ref={ref} className={reduce ? '' : last ? 'relative h-svh min-h-[36rem]' : 'relative -mb-[100svh] h-[200svh] min-h-[72rem]'} style={{ zIndex: i + 1 }}>
      <div className={reduce ? '' : 'sticky top-0 h-svh min-h-[36rem] overflow-clip bg-ink [perspective:1400px]'}>
        <motion.article className={`relative h-full origin-top overflow-clip border-t-[14px] border-royal ${['bg-surface', 'bg-canvas', 'bg-ice', 'bg-surface'][i % 4]}`} style={reduce ? undefined : { scale, rotateX }}>
          <PostScene name={post.scene} progress={reduce ? done : live} area={area} className={`absolute inset-0 h-full w-full ${wide ? (flip ? MASK.left : MASK.right) : MASK.top}`} />
          <div className="wrap pointer-events-none relative flex h-full items-end lg:items-center">
            <div className={`pointer-events-auto pb-[max(1.5rem,4svh)] lg:w-[39%] lg:pb-0 ${flip ? 'lg:ml-auto' : ''} ${reduce ? 'pb-10 pt-[46svh] lg:py-[24svh]' : ''}`}>
              <p className="text-body"><time dateTime={post.date}>{formatDate(post.date, lang)}</time>. {post.tags.join(', ')}</p>
              <h2 className="mt-3 text-[clamp(1.85rem,min(4.1vw,7.4svh),4.2rem)] font-extrabold leading-[1] tracking-[-0.03em]">{post.title}</h2>
              <p className="mt-4 max-w-[34rem] leading-relaxed text-body lg:text-lg">{post.summary}</p>
              <Link to={`/blog/${post.id}`} aria-label={`${t('blog.read')}: ${post.title}`} className="btn press mt-6 bg-ink text-paper after:absolute after:inset-0 hover:bg-royal max-md:w-full">{t('blog.read')}</Link>
            </div>
          </div>
          <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink" style={{ opacity: shade }} />
        </motion.article>
      </div>
    </li>
  )
}

// The other posts, at the end of a post: plain rows, the one under the pointer gets heavy.
export function PostRows({ posts }) {
  const { lang } = useLang()
  return (
    <ul className="border-b-2 border-ink">
      {newest(posts).map((p) => (
        <li key={p.id} className="border-t-2 border-ink">
          <Link to={`/blog/${p.id}`} className="press group grid gap-x-10 gap-y-1 py-7 md:grid-cols-[13rem_1fr] md:items-baseline md:py-9">
            <time dateTime={p.date} className="text-body">{formatDate(p.date, lang)}</time>
            <span className="text-[clamp(1.6rem,3.6vw,3.4rem)] font-light leading-[1.04] tracking-[-0.03em] transition-[font-weight,color] duration-300 group-hover:font-extrabold group-hover:text-royal group-focus-visible:font-extrabold">{p.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

// /blog: notes on the tools I use, newest first.
export default function BlogPage() {
  const { t, c: { posts } } = useLang()
  const list = newest(posts)
  return (
    <>
      <PageHero title={t('blog.title')} intro={t('blog.intro')} />
      <ul aria-label={t('blog.title')}>
        {list.map((p, i) => <Sheet key={p.id} post={p} i={i} last={i === list.length - 1} />)}
      </ul>
    </>
  )
}
