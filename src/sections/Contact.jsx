import { useRef } from 'react'
import SectionHeading from '../components/ui/SectionHeading'
import SceneLayer from '../components/SceneLayer'
import useSceneInput from '../hooks/useSceneInput'
import Reveal from '../components/ui/Reveal'
import CopyEmail from '../components/CopyEmail'
import ContactForm from '../components/ContactForm'
import { useLang } from '../i18n/context'

export default function Contact() {
  const { t } = useLang()
  const ref = useRef(null)
  const input = useSceneInput(ref, { from: 'enter' })

  return (
    <section id="contact" ref={ref} className="relative isolate overflow-hidden border-t border-mist bg-canvas py-32 text-ink">
      {/* closing frame: the same live scene as the opening, behind a glass form */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_75%_60%,rgb(255_120_50/0.18),transparent_70%)]" />
      <SceneLayer layer="finale" input={input} watch={ref} className="-z-10 opacity-60" />
      <div className="wrap relative grid items-start gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:pt-6">
          <SectionHeading title={t('contact.title')} dark />
          <Reveal delay={0.1} className="mt-8 max-w-md text-lg leading-relaxed text-body">
            {t('contact.intro')}
          </Reveal>
          <Reveal delay={0.16}><CopyEmail /></Reveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-6">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  )
}
