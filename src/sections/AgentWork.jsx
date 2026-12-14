import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import Link from '../components/ui/Link'
import { useLang } from '../i18n/context'
import { images } from '../data/images'
import { routes } from '../lib/router'
import { at } from '../lib/motion'

// Daily work with AI agents: the real link graph of the vault's AI Tools folder, the counts
// behind it (taken from the vault, see data/agents.js), and the tools grouped like the stack list.
export default function AgentWork() {
  const { t, lang, c: { vaultStats, agentGroups, agentGraph } } = useLang()
  const num = (n) => n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')

  return (
    <section id="agents" className="border-t border-mist py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading title={t('agents.title')} />
          </div>
          <Reveal className="text-body lg:col-span-5">
            <p className="text-lg leading-relaxed">{t('agents.intro')}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <Reveal as="figure" className="lg:col-span-7">
            <img
              src={images[agentGraph.image]}
              width="1400"
              height="900"
              loading="lazy"
              alt={t('agents.graph', { notes: agentGraph.notes, links: agentGraph.links })}
              className="h-auto w-full rounded-2xl border border-mist bg-canvas"
            />
            <figcaption className="mt-3 text-sm leading-relaxed text-hint">
              {t('agents.graph', { notes: agentGraph.notes, links: agentGraph.links })}
            </figcaption>
          </Reveal>

          <div className="lg:col-span-5">
            <dl className="grid grid-cols-2 border-l border-t border-mist">
              {vaultStats.map((s, i) => (
                <Reveal key={s.id} delay={at(i)} className="flex flex-col-reverse justify-end gap-1 border-b border-r border-mist p-5">
                  <dt className="text-sm leading-snug text-body">{s.label}</dt>
                  <dd className="text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-none tracking-tight tabular-nums text-ink">{num(s.value)}</dd>
                </Reveal>
              ))}
            </dl>
            <p className="mt-3 text-sm text-hint">{t('agents.counted')}</p>
          </div>
        </div>

        <dl className="mt-16 border-t border-mist">
          {agentGroups.map((g, i) => (
            <Reveal key={g.id} delay={at(i)} className="grid gap-2 border-b border-mist py-5 md:grid-cols-[13rem_1fr]">
              <dt className="font-semibold text-royal">{g.label}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-lg font-medium text-ink">
                  {g.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
                <p className="mt-1.5 text-sm text-body">{g.note}</p>
              </dd>
            </Reveal>
          ))}
        </dl>

        <p className="mt-10">
          <Link to={routes.blog} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-7 font-semibold text-canvas transition-colors hover:bg-royal">
            {t('agents.blog')} <span aria-hidden="true">&rarr;</span>
          </Link>
        </p>
      </div>
    </section>
  )
}
