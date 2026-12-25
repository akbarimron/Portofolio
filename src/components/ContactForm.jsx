import { useState } from 'react'
import { profile } from '../data/profile'
import { useLang } from '../i18n/context'

// the values are what the mail server accepts; the visitor reads the label
const CATEGORIES = [{ value: 'Web & Software', label: 'form.web' }, { value: 'Motion & Video', label: 'form.motion' }, { value: '3D', label: 'form.three' }]
const field = 'w-full rounded-[4px] border-2 border-hint bg-surface px-4 py-3 text-base text-ink placeholder:text-hint focus-visible:border-royal'

// returns i18n keys, not text, so an error already on screen follows a language switch
function validate({ name, email, message }) {
  const e = {}
  if (!name.trim()) e.name = 'form.errName'
  if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'form.errEmail'
  if (message.trim().length < 10) e.message = 'form.errMessage'
  return e
}

const compose = ({ name, email, message }, category, subject) => {
  const body = `${message}\n\n${name}\n${email}`
  const q = (s) => encodeURIComponent(s)
  return {
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${q(profile.email)}&su=${q(subject)}&body=${q(body)}`,
    mailto: `mailto:${profile.email}?subject=${q(subject)}&body=${q(body)}`,
  }
}

// The form posts to /api/contact (server/contact-server.mjs), which emails the owner's Gmail
// directly. If that service is not configured or fails (dev server, missing env vars, SMTP error), the visitor gets Gmail / mailto links with everything prefilled,
// so a message is never lost.
// status: idle | sending | sent | fallback
export default function ContactForm({ onSent }) {
  const { t } = useLang()
  const [v, setV] = useState({ name: '', email: '', message: '', website: '' })
  const [category, setCategory] = useState(CATEGORIES[0].value)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [links, setLinks] = useState(null)

  const set = (k) => (e) => { onSent?.(false); setV((s) => ({ ...s, [k]: e.target.value })) }

  async function submit(e) {
    e.preventDefault()
    if (status === 'sending') return
    const found = validate(v)
    setErrors(found)
    setLinks(null)
    if (Object.keys(found).length) return e.target.elements.namedItem(Object.keys(found)[0])?.focus() // the first field to fix
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, category }),
      })
      if (res.ok) {
        setStatus('sent')
        onSent?.(true)
        setV({ name: '', email: '', message: '', website: '' })
        return
      }
    } catch {
      // network error: fall through to the Gmail links
    }
    setLinks(compose(v, category, t('form.subject', { category, name: v.name })))
    setStatus('fallback')
  }

  const Err = ({ id }) =>
    errors[id] ? <p id={`${id}-err`} className="mt-1.5 font-medium text-error-text">{t(errors[id])}</p> : null
  const aria = (id) => ({ 'aria-invalid': !!errors[id], 'aria-describedby': errors[id] ? `${id}-err` : undefined })

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block font-medium">{t('form.name')}</label>
          <input id="name" value={v.name} onChange={set('name')} autoComplete="name" placeholder={t('form.namePh')} className={field} {...aria('name')} />
          <Err id="name" />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block font-medium">{t('form.email')}</label>
          <input id="email" type="email" value={v.email} onChange={set('email')} autoComplete="email" placeholder={t('form.emailPh')} className={field} {...aria('email')} />
          <Err id="email" />
        </div>
      </div>

      <fieldset>
        <legend className="mb-1.5 font-medium">{t('form.topic')}</legend>
        <div className="grid grid-cols-3">
          {CATEGORIES.map((c) => (
            <label key={c.value} className="relative -ml-0.5 cursor-pointer first:ml-0">
              <input type="radio" name="category" value={c.value} checked={category === c.value} onChange={() => setCategory(c.value)} className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none" />
              <span className="press pointer-events-none relative grid min-h-12 place-items-center border-2 border-hint px-2 text-center leading-tight peer-checked:border-ink peer-checked:bg-ink peer-checked:font-bold peer-checked:text-paper">{t(c.label)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="message" className="mb-1.5 block font-medium">{t('form.message')}</label>
        <textarea id="message" rows={4} value={v.message} onChange={set('message')} placeholder={t('form.messagePh')} className={`${field} resize-none`} {...aria('message')} />
        <Err id="message" />
      </div>

      {/* honeypot: hidden from people, filled in by bots; the server drops those messages */}
      <div aria-hidden="true" className="sr-only">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} />
        </label>
      </div>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn press w-full bg-royal text-lg text-surface hover:bg-ink disabled:cursor-wait disabled:opacity-70"
      >
        {status === 'sending' ? t('form.sending') : t('form.submit')}
      </button>
      <p aria-live="polite" className="leading-relaxed text-body">
        {status === 'sent' && <span className="font-medium text-ink">{t('form.done')}</span>}
        {status === 'fallback' && links && (
          <>
            {t('form.fail')}{' '}
            <a href={links.gmail} target="_blank" rel="noreferrer" className="font-medium text-royal underline underline-offset-4">{t('form.gmail')}</a>
            {', '}
            <a href={links.mailto} className="font-medium text-royal underline underline-offset-4">{t('form.mailto')}</a>
          </>
        )}
        {(status === 'idle' || status === 'sending') && t('form.hint', { to: profile.email })}
      </p>
    </form>
  )
}
