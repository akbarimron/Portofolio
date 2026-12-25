import { useEffect, useState } from 'react'
import { CheckIcon, CopyIcon, ExternalIcon } from './ui/Icons'
import { profile } from '../data/profile'
import { useLang } from '../i18n/context'

export default function CopyEmail() {
  const { t } = useLang()
  const [state, setState] = useState('idle') // idle | copied | failed

  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => setState('idle'), 2200)
    return () => clearTimeout(t)
  }, [state])

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={`mailto:${profile.email}`} className="textlink press text-xl hover:text-royal">
          {profile.email}
        </a>
        <button
          type="button"
          onClick={copy}
          className="press inline-flex min-h-11 items-center gap-2 rounded-[4px] border-2 border-hint px-4 font-medium hover:border-ink hover:bg-ice"
        >
          {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
          {state === 'copied' ? t('copy.copied') : t('copy.copy')}
        </button>
        <span aria-live="polite" className="text-sm text-body">
          {state === 'failed' && t('copy.failed')}
        </span>
      </div>
      <a
        href={profile.links.Instagram}
        target="_blank"
        rel="noreferrer"
        className="textlink press mt-2 text-lg hover:text-royal"
      >
        {t('copy.instagram', { user: profile.instagram })} <ExternalIcon />
      </a>
    </div>
  )
}
