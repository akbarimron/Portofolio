import { useState } from 'react'
import SectionHeading from '../components/ui/SectionHeading'
import Reveal from '../components/ui/Reveal'
import CopyEmail from '../components/CopyEmail'
import ContactForm from '../components/ContactForm'
import Sitter from '../components/gym/Sitter'
import { useLang } from '../i18n/context'

export default function Contact() {
  const { t } = useLang()
  const [sent, setSent] = useState(false)

  return (
    <section id="contact" className="relative overflow-x-clip bg-surface pb-56 pt-20 md:pt-28 lg:pb-44">
      <div className="wrap grid items-start gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeading title={t('contact.title')} className="!text-[clamp(2.5rem,5.6vw,5.2rem)]" />
          <p className="mt-7 max-w-md text-lg leading-relaxed text-body">{t('contact.intro')}</p>
          <CopyEmail />
        </div>
        <Reveal kind="slideRight" className="lg:col-span-6 lg:pt-3">
          <ContactForm onSent={setSent} />
        </Reveal>
      </div>
      <Sitter happy={sent} className="absolute -bottom-[92px] right-[8%] z-10 h-[250px] w-[220px] lg:-bottom-[118px] lg:left-[33%] lg:right-auto lg:h-[330px] lg:w-[300px]" />
    </section>
  )
}
