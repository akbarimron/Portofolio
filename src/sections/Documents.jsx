import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import SectionHeading from '../components/ui/SectionHeading'
import SafeImage from '../components/ui/SafeImage'
import DocumentDialog from '../components/DocumentDialog'
import useFileExists from '../hooks/useFileExists'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

const PAGES = 8

// One page of the portfolio. It turns over the top edge like a flip chart, and its back is plain paper.
// It takes no taps: a page that has been turned lies over the buttons of the paper above it.
function Page({ n, p, last }) {
  const a = 0.24 + ((n - 1) / PAGES) * 0.72
  const rotateX = useTransform(p, [a, a + 0.72 / PAGES], last ? [0, 0] : [0, 176])
  const show = useTransform(rotateX, (r) => (r > 92 ? 'hidden' : 'visible'))
  return (
    <motion.span className="pointer-events-none absolute inset-0 block origin-top [transform-style:preserve-3d]" style={{ rotateX, zIndex: PAGES - n }}>
      <motion.span className="absolute inset-0 block border border-mist bg-surface" style={{ visibility: show }}>
        <SafeImage src={images[`doc-porto-${n}`]} alt="" className="h-full w-full" />
      </motion.span>
      <span className="absolute inset-0 block border border-mist bg-ice max-md:hidden [backface-visibility:hidden] [transform:rotateX(180deg)]" />
    </motion.span>
  )
}

function Doc({ doc, onOpen, className, children }) {
  const { t } = useLang()
  const status = useFileExists(doc.file)
  const ready = status === 'yes'
  return (
    <li className={className}>
      <button type="button" disabled={!ready} onClick={() => onOpen(doc)} aria-label={`${t('docs.preview')}: ${doc.title}`} className="block w-full [perspective:1500px]">{children}</button>
      <h3 className="mt-8 text-[clamp(1.6rem,2.6vw,2.4rem)] font-extrabold leading-tight tracking-[-0.02em]">{doc.title}</h3>
      <p className="mt-1.5 max-w-md text-lg leading-snug text-body">{status === 'no' ? t('docs.missing') : doc.text}</p>
      {status !== 'no' && (
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" disabled={!ready} onClick={() => onOpen(doc)} className="btn press bg-ink text-paper hover:bg-royal disabled:opacity-60">{t('docs.preview')}</button>
          <a href={doc.file} download={doc.download} className="textlink press hover:text-royal">{t('docs.download')}</a>
        </div>
      )}
    </li>
  )
}

// Two papers on a table. They get up and face you as they come near, then the portfolio leafs through itself.
export default function Documents() {
  const { t, c: { documents } } = useLang()
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(null)
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.55'] })
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 22 })
  const up = (from, to) => [0, 0.42].map((_, i) => (reduce ? to : [from, to][i]))
  const tiltA = useTransform(p, [0, 0.42], up(64, 0)), turnA = useTransform(p, [0, 0.42, 1], reduce ? [0, 0, 0] : [-24, -4, -1.5])
  const tiltB = useTransform(p, [0, 0.42], up(66, 0)), turnB = useTransform(p, [0, 0.42, 1], reduce ? [0, 0, 0] : [20, 2.5, 0.5])
  const [cv, portfolio] = documents

  return (
    <section id="documents" className="overflow-x-clip bg-surface py-20 md:py-28">
      <div className="wrap">
        <SectionHeading title={t('docs.title')} className="max-w-[7ch]" />
        {/* the portfolio climbs beside the heading: its pages need the room above to turn over */}
        <ul ref={ref} className="mt-12 grid gap-x-16 gap-y-20 md:-mt-[3.5rem] md:grid-cols-12 md:items-end lg:-mt-[5.5rem]">
          <Doc doc={cv} onOpen={setOpen} className="max-md:mx-auto max-md:w-full md:col-span-5 md:pt-28 lg:col-span-4 lg:pt-36">
            <motion.span className="relative mx-auto block aspect-[1000/1415] w-full max-w-[26rem] border border-mist shadow-[12px_16px_0_var(--color-ice)] max-md:w-[78%]" style={{ rotateX: tiltA, rotateZ: turnA }}>
              <SafeImage src={images['doc-cv']} alt="" className="h-full w-full" imgClassName="object-top" />
            </motion.span>
          </Doc>
          <Doc doc={portfolio} onOpen={setOpen} className="md:col-span-7 lg:col-span-8">
            <motion.span className="relative block aspect-[1000/707] w-full shadow-[12px_16px_0_var(--color-ice)] [transform-style:preserve-3d]" style={{ rotateX: tiltB, rotateZ: turnB }}>
              {reduce
                ? <SafeImage src={images['doc-porto-1']} alt="" className="h-full w-full border border-mist" />
                : Array.from({ length: PAGES }, (_, i) => <Page key={i} n={i + 1} p={p} last={i === PAGES - 1} />)}
            </motion.span>
          </Doc>
        </ul>
      </div>
      {open && <DocumentDialog doc={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
