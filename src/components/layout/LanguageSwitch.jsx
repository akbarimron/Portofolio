import { useLang } from '../../i18n/context'

const CODES = ['id', 'en']

// One button that flips the language. Both codes are shown: the heavy one is active,
// and the label names the language a click will switch to.
export default function LanguageSwitch({ className = '' }) {
  const { lang, setLang, t } = useLang()
  const other = lang === 'id' ? 'en' : 'id'

  return (
    <button
      type="button"
      onClick={() => setLang(other)}
      aria-label={`${t('lang.switch')}: ${t(`lang.${other}`)}`}
      className={`press flex min-h-11 items-center gap-1.5 px-2 text-sm ${className}`}
    >
      {CODES.map((code) => (
        <span key={code} aria-hidden="true" lang={code} className={`border-b-[3px] transition-[font-weight,border-color] duration-200 ${lang === code ? 'border-royal font-bold' : 'border-transparent font-normal'}`}>
          {code.toUpperCase()}
        </span>
      ))}
    </button>
  )
}
