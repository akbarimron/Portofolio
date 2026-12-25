import { useLang } from '../../i18n/context'
import { openIntro } from '../../lib/intro'
import { ExternalIcon } from '../ui/Icons'

// The bar has come down to the floor: the page ends on it.
export default function Footer() {
  const { t, c: { profile, credits } } = useLang()
  const links = Object.entries(profile.links).filter(([, href]) => href)

  return (
    <footer className="border-t-[14px] border-royal bg-ink text-paper on-dark">
      <div className="wrap py-10 md:py-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-2xl font-bold tracking-tight">{profile.first} {profile.last}</p>
            <p className="mt-2 max-w-sm text-paper/75">{t('footer.built', { year: new Date().getFullYear() })}</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-10 sm:flex sm:flex-wrap sm:gap-x-7">
            {links.map(([name, href]) => (
              <li key={name}><a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 hover:underline">{name} <ExternalIcon /></a></li>
            ))}
            <li><button type="button" onClick={openIntro} className="press inline-flex min-h-11 items-center hover:underline">{t('footer.intro')}</button></li>
            <li><a href="#top" className="inline-flex min-h-11 items-center hover:underline">{t('footer.top')}</a></li>
          </ul>
        </div>
        <details className="group mt-8">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-paper/75 hover:text-paper [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="inline-block w-3 text-center group-open:hidden">+</span>
            <span aria-hidden="true" className="hidden w-3 text-center group-open:inline-block">-</span>
            {t('footer.credits')}
          </summary>
          <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-paper/80 md:grid-cols-2 md:gap-x-10">
            {credits.map((x) => (
              <li key={x.what}>{x.what}: <a href={x.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{x.by}</a>, {x.terms ? <a href={x.terms} target="_blank" rel="noreferrer" className="underline underline-offset-4">{x.license}</a> : x.license}.</li>
            ))}
          </ul>
        </details>
      </div>
    </footer>
  )
}
