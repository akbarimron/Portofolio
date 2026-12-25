import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import SafeImage from '../components/ui/SafeImage'
import DetailDialog from '../components/DetailDialog'
import useMedia from '../hooks/useMedia'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

// A pile of prints. The one on top belongs to the role you are reading; the next one is under it.
function Pile({ items, at }) {
  return (
    <div aria-hidden="true" className="relative aspect-[5/4] w-full [perspective:1300px]">
      {items.map((it, i) => {
        const d = i - at, deep = Math.min(d, 3)
        const transform = d < 0
          ? 'translate3d(-150%, 14%, 160px) rotateY(48deg) rotateZ(-22deg)'
          : `translate3d(${deep * 9}px, ${deep * 12}px, ${deep * -46}px) rotateZ(${d ? (i % 2 ? 3.4 : -2.8) : -1}deg)`
        return (
          <span key={it.id} className="absolute inset-0 block bg-surface p-3 shadow-[10px_14px_0_var(--color-mist)] transition-transform duration-[900ms] ease-emph" style={{ transform, zIndex: 20 - i, visibility: d > 3 ? 'hidden' : 'visible' }}>
            <SafeImage src={images[it.photo]} alt="" className="h-full w-full" />
          </span>
        )
      })}
    </div>
  )
}

// Phones: every role brings its own print, which tips up from the page as it arrives.
function Tip({ image }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'start 0.45'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [62, 0])
  return (
    <span ref={ref} aria-hidden="true" className="mb-5 block [perspective:900px]">
      <motion.span className="block origin-bottom bg-surface p-2.5 shadow-[7px_9px_0_var(--color-mist)]" style={{ rotateX }}>
        <SafeImage src={images[image]} alt="" className="aspect-[16/10] w-full" />
      </motion.span>
    </span>
  )
}

export default function Experience() {
  const { t, c: { experience, filters, experienceDetail } } = useLang()
  const wide = useMedia('(min-width: 1024px)')
  const [filter, setFilter] = useState('all')
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(null)
  const list = useRef(null)
  const items = experience.filter((e) => filter === 'all' || e.group === filter)

  // the row in the middle band of the screen is the one being read
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(Number(e.target.dataset.i))), { rootMargin: '-42% 0px -46% 0px' })
    for (const li of list.current.children) io.observe(li)
    return () => io.disconnect()
  }, [filter])

  return (
    <section id="experience" className="py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-x-10 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading title={t('experience.title')} className="max-w-[12ch]" />
          <div role="group" aria-label={t('experience.filter')} className="flex self-start max-md:w-full lg:self-end">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => { setFilter(f.id); setAt(0) }}
                className={`press -ml-0.5 min-h-12 border-2 px-4 leading-tight first:ml-0 max-md:flex-auto max-md:px-3 md:px-5 ${filter === f.id ? 'border-ink bg-ink font-bold text-paper' : 'border-hint hover:border-ink hover:bg-ice'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="sr-only">{t('experience.count', { n: items.length })}</p>

        <div className="mt-10 grid gap-x-[6vw] lg:mt-14 lg:grid-cols-12">
          {wide && (
            <div className="lg:col-span-5">
              <div className="sticky top-[22svh]"><Pile key={filter} items={items} at={Math.min(at, items.length - 1)} /></div>
            </div>
          )}
          <ul ref={list} className="lg:col-span-7 lg:pb-[12svh]">
            {items.map((item, i) => {
              const on = i === at
              return (
                <li key={item.id} data-i={i} className="relative border-t-2 border-ink max-lg:border-t-0 max-lg:pb-14 lg:last:border-b-2">
                  {!wide && <Tip image={item.photo} />}
                  <button type="button" onClick={() => setOpen(item)} aria-label={t('detail.viewOf', { title: item.title })} className="group block w-full text-left lg:py-9">
                    <span className="block text-lg text-body">{item.meta}</span>
                    <span className={`mt-1 block text-[clamp(1.65rem,3.1vw,3rem)] leading-[1.03] tracking-[-0.03em] transition-[font-weight] duration-500 ${on || !wide ? 'font-extrabold' : 'font-light'}`}>{item.title}</span>
                    <span className="mt-2 block font-semibold">{item.org}</span>
                    <span className="mt-2 block max-w-[38rem] text-lg leading-relaxed text-body">{item.text}</span>
                    <span className="textlink mt-1 text-royal group-hover:text-ink">{t('detail.view')}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      {open && <DetailDialog title={open.title} subtitle={`${open.org}. ${open.meta}`} detail={experienceDetail[open.id]} onClose={() => setOpen(null)} />}
    </section>
  )
}
