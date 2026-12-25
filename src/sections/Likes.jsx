import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import ProjectDialog from '../components/ProjectDialog'
import SafeImage from '../components/ui/SafeImage'
import useCanvas from '../hooks/useCanvas'
import useScrollFrame from '../hooks/useScrollFrame'
import useVault from '../hooks/useVault'
import { ACTS, STEPS, draw } from '../components/likes/scene'
import { images } from '../data/images'
import { useLang } from '../i18n/context'

const isTall = (w, h) => h > w * 1.05
const big = 'text-[clamp(3.3rem,min(8.6vw,15svh),8.4rem)] font-extrabold leading-[0.88] tracking-[-0.045em]'
const last = (p, list) => list.reduce((n, at, i) => (p >= at ? i : n), 0)

function Folders({ focus, onFocus }) {
  const { t, c: { likes } } = useLang()
  return (
    <div role="group" aria-label={t('likes.show')} className="mt-5 flex flex-wrap gap-x-1 max-lg:mt-3 lg:-ml-3">
      {likes.groups.map((g) => (
        <button key={g.id} type="button" aria-pressed={focus === g.id} onClick={() => onFocus(g.id)}
          className={`press min-h-11 rounded-[4px] px-3 text-[1.05rem] ${focus === g.id ? 'bg-royal font-bold text-surface' : 'hover:bg-mist/60'}`}>
          {g.label}
        </button>
      ))}
    </div>
  )
}

function Groups({ step, all }) {
  const { c: { agentGroups } } = useLang()
  return (
    <ol className="mt-5 max-w-[27rem] max-lg:mt-3">
      {agentGroups.map((g, i) => {
        const on = all || i === step
        return (
          <li key={g.id} aria-current={!all && on ? 'step' : undefined} className={`border-t-2 py-2 transition-colors duration-300 ${on ? 'border-royal' : 'border-mist max-lg:hidden'}`}>
            <span className={`block text-xl leading-tight transition-[font-weight] duration-300 ${on ? 'font-extrabold' : 'font-normal text-hint'}`}>{g.label}</span>
            {/* the row that is being read opens, the others are only their name */}
            <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-emph ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
              <span className="overflow-hidden leading-snug text-body">{g.note}<span className="sr-only"> {g.items.join(', ')}</span></span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Copy({ act, i, now, children }) {
  const on = now === i, before = now > i
  return (
    <article inert={!on} className={`absolute inset-x-0 bottom-0 pb-[max(1.6rem,4.5svh)] lg:inset-y-0 lg:flex lg:max-w-[33rem] lg:flex-col lg:justify-center lg:pb-0 ${i === 2 ? 'on-dark text-paper' : ''} ${on ? '' : 'pointer-events-none'}`}>
      <h3 className={`overflow-clip pb-[0.12em] ${big}`} style={{ overflowClipMargin: '0.05em' }}>
        <span className={`block ${on ? 'translate-y-0 duration-700 ease-emph' : `${before ? '-translate-y-[115%]' : 'translate-y-[115%]'} duration-300 ease-in`} transition-transform`}>{act.name}</span>
      </h3>
      <div className={`transition-[clip-path,translate] ${on ? 'translate-x-0 delay-100 duration-700 ease-emph [clip-path:inset(0_-20%_-20%_-5%)]' : '-translate-x-6 duration-200 ease-in [clip-path:inset(0_100%_0_0)]'}`}>
        <p className={`mt-3 max-w-[27rem] text-[1.02rem] leading-snug lg:text-lg lg:leading-relaxed ${i === 2 ? 'text-paper/90' : 'text-body'}`}>{act.text}</p>
        {children}
      </div>
    </article>
  )
}

// Without motion: the same three pictures, standing still, one under the other.
function Still({ scene, p, focus }) {
  const cv = useRef(null)
  const paint = () => { const { ctx, w, h } = box.current; if (ctx && scene) draw(ctx, w, h, p, scene, { tall: true, focus }) }
  const box = useCanvas(cv, paint)
  useEffect(paint)
  return <canvas ref={cv} aria-hidden="true" className="h-[26rem] w-full" />
}

export default function Likes() {
  const { lang, c: { likes } } = useLang()
  const reduce = useReducedMotion()
  const wrap = useRef(null), cv = useRef(null), pos = useRef(0)
  const [act, setAct] = useState(0)
  const [step, setStep] = useState(0)
  const [focus, setFocus] = useState(1)

  const scene = useVault()

  const render = (p) => {
    const { ctx, w, h } = box.current
    // the chosen folder only matters while the whole vault is in view; the flight goes to the AI notes
    if (ctx && scene) draw(ctx, w, h, p, scene, { tall: isTall(w, h), focus: p < 0.27 ? focus : 1 })
  }
  const box = useCanvas(cv, () => render(pos.current))
  useScrollFrame(wrap, (p) => {
    pos.current = p
    render(p)
    setAct(p > 0.652 && p < ACTS[2] ? 1.5 : last(p, ACTS)); setStep(last(p, STEPS)) // 1.5 = between two texts, while the board rolls out
  }, { follow: 7, enabled: !reduce, idle: false })
  useEffect(() => { if (!reduce) render(pos.current) })
  useEffect(() => { document.fonts?.ready.then(() => render(pos.current)) }, [scene, lang]) // canvas text needs the font

  const extra = [<Folders key="v" focus={focus} onFocus={setFocus} />, <Groups key="g" step={step} all={reduce} />, null]

  return (
    <section id="kesukaan" className="relative bg-canvas">
      <h2 className="sr-only">{likes.title}</h2>
      {reduce ? (
        <div className="wrap grid gap-16 py-20 lg:grid-cols-3">
          {likes.acts.map((a, i) => (
            <article key={a.id} className={i === 2 ? 'rounded-[6px] bg-board p-5 text-paper' : ''}>
              <h3 className="text-5xl font-extrabold tracking-tight">{a.name}</h3>
              <p className="mt-3 leading-relaxed">{a.text}</p>
              {extra[i]}
              <Still scene={scene} p={[0.2, 0.47, 1][i]} focus={focus} />
            </article>
          ))}
        </div>
      ) : (
        <div ref={wrap} className="h-[410vh] max-lg:h-[380vh]">
          <div className="sticky top-0 h-svh min-h-[34rem] overflow-clip">
            <canvas ref={cv} aria-hidden="true" className="absolute inset-0 h-full w-full" />
            <div className="wrap relative h-full">
              <div className="relative h-full">
                {likes.acts.map((a, i) => <Copy key={a.id} act={a} i={i} now={act}>{extra[i]}</Copy>)}
              </div>
            </div>
          </div>
        </div>
      )}
      <Devices />
    </section>
  )
}

const pads = { backgroundImage: 'repeating-linear-gradient(180deg, #e8a55c 0 16px, transparent 16px 34px)' }

// The finished hardware, soldered to the same board: each photo is a part with its own pins.
function Device({ d, i, onOpen }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'start 0.42'] })
  const y = useTransform(scrollYProgress, [0, 1], [-70, 0]), scale = useTransform(scrollYProgress, [0, 1], [1.18, 1])
  const rotate = useTransform(scrollYProgress, [0, 1], [i ? 7 : -6, 0])
  const shadow = useTransform(scrollYProgress, [0, 0.9, 1], ['0 90px 60px rgb(6 43 30 / 0.45)', '0 24px 18px rgb(6 43 30 / 0.5)', '0 6px 0 rgb(6 43 30 / 0.55)'])
  return (
    <li ref={ref} className={i ? 'lg:col-span-5 lg:mt-40' : 'lg:col-span-7'}>
      <motion.button type="button" onClick={onOpen} aria-label={`${d.name}: ${t('deck.detail')}`} style={reduce ? undefined : { y, scale, rotate }} className="group relative block w-full px-4">
        <span aria-hidden="true" className="absolute inset-y-6 left-0 w-5" style={pads} /><span aria-hidden="true" className="absolute inset-y-6 right-0 w-5" style={pads} />
        <motion.span className="relative block overflow-hidden rounded-[6px]" style={reduce ? undefined : { boxShadow: shadow }}>
          <SafeImage src={images[d.image]} alt={d.alt} className={i ? 'aspect-[4/3]' : 'aspect-[16/9]'} imgClassName="h-full w-full object-cover transition-transform duration-700 ease-emph group-hover:scale-[1.04] group-active:scale-100" />
        </motion.span>
      </motion.button>
      <div className="mt-6 px-4">
        <h3 className="text-[clamp(1.6rem,2.8vw,2.5rem)] font-extrabold leading-tight tracking-tight">{d.name}</h3>
        <p className="mt-2 max-w-[30rem] leading-relaxed text-paper/90">{d.text}</p>
        <button type="button" onClick={onOpen} className="textlink press mt-1">{t('deck.detail')}</button>
      </div>
    </li>
  )
}

function Devices() {
  const { c: { likes, research, projects } } = useLang()
  const [open, setOpen] = useState(null)
  const full = (d) => (d.research ? research.find((r) => r.id === d.research) : projects.find((p) => p.id === d.project))
  return (
    <div className="on-dark overflow-x-clip bg-board text-paper">
      <ul className="wrap grid gap-x-12 gap-y-16 pb-24 pt-14 lg:grid-cols-12 lg:pb-32">
        {likes.devices.map((d, i) => <Device key={d.id} d={d} i={i} onOpen={() => setOpen(full(d))} />)}
      </ul>
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
