import { useRef, useState } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import { useLang } from '../i18n/context'

// The weight stack of a cable machine. Every slab is a group of tools; scrolling moves the pin down
// one slab at a time, and everything above the pin is lifted. The slab with the pin shows its tools.
export default function Stack() {
  const { t, c: { stack } } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const slabs = stack.flatMap((c) => c.groups.map((g) => ({ ...g, cluster: c.cluster })))
  const [pin, setPin] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (p) => !reduce && setPin(Math.min(slabs.length - 1, Math.max(0, Math.floor(p * slabs.length * 0.999)))))

  // choosing a slab scrolls to its place, so the scroll position and the pin never disagree
  const choose = (i) => {
    if (reduce) { setPin(i); return }
    const el = ref.current, run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / slabs.length) * run, behavior: 'smooth' })
  }

  return (
    <section id="stack" ref={ref} className={`relative ${reduce ? '' : 'h-[250vh]'}`}>
      <div className="sticky top-0 flex h-svh min-h-[36rem] flex-col overflow-clip">
        <div className="wrap grid h-full gap-x-12 max-lg:grid-rows-[auto_1fr] lg:grid-cols-12">
          <div className="pt-[max(4.6rem,10svh)] lg:col-span-4 lg:pt-[18svh]">
            <SectionHeading title={t('stack.title')} className="!text-[clamp(2.3rem,4.8vw,4.8rem)]" />
            <p className="mt-5 max-w-[24rem] text-lg leading-relaxed text-body max-lg:hidden">{t('stack.intro')}</p>
          </div>
          <div className="relative flex flex-col justify-end pb-[max(1.25rem,5svh)] lg:col-span-8">
            <span aria-hidden="true" className="absolute inset-y-0 left-[12%] w-1.5 bg-mist" />
            <span aria-hidden="true" className="absolute inset-y-0 right-[12%] w-1.5 bg-mist" />
            <span aria-hidden="true" className="absolute bottom-1/3 left-1/2 top-0 w-2 -translate-x-1/2 bg-ink" />
            <ul className="relative flex flex-col gap-1 pr-10 md:pr-16">
              {slabs.map((g, i) => {
                const on = i === pin
                return (
                  <li key={g.label} className="relative transition-transform duration-700 ease-emph" style={{ transform: i <= pin ? 'translateY(-3.4svh)' : 'none' }}>
                    <button type="button" aria-expanded={on} onClick={() => choose(i)} className={`block w-full rounded-[4px] px-4 py-2.5 text-left transition-colors duration-300 md:px-7 md:py-3.5 ${on ? 'bg-ink text-paper' : 'bg-ink text-paper hover:bg-[#3a3027]'}`}>
                      <span className="flex min-h-7 items-baseline justify-between gap-4">
                        <span className={`text-lg leading-tight transition-[font-weight] duration-300 md:text-xl ${on ? 'font-extrabold' : 'font-medium'}`}>{g.label}</span>
                        <span className="text-[0.95rem] text-paper/80 max-sm:hidden">{g.cluster}</span>
                      </span>
                      <span className={`grid transition-[grid-template-rows] duration-700 ease-emph ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                        <span className="overflow-hidden">
                          <span className="flex flex-wrap gap-x-5 gap-y-1 pb-2 pt-3 text-[clamp(1.35rem,2.7vw,2.5rem)] leading-[1.12] tracking-[-0.02em] md:gap-x-8">
                            {g.items.map((it) => <span key={it} className={g.hot.includes(it) ? 'font-extrabold' : 'font-light'}>{it}</span>)}
                          </span>
                        </span>
                      </span>
                    </button>
                    {/* the pin */}
                    <span aria-hidden="true" className="absolute right-0 top-4 flex w-0 items-center transition-transform duration-500 ease-emph md:top-5" style={{ transform: on ? 'none' : 'translateX(9rem)' }}>
                      <span className="h-[14px] w-4 shrink-0 bg-royal md:w-14" /><span className="-ml-2 size-7 shrink-0 rounded-full bg-royal md:size-8" />
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
