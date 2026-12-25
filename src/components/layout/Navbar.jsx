import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import useActiveSection from '../../hooks/useActiveSection'
import { useLang } from '../../i18n/context'
import LanguageSwitch from './LanguageSwitch'
import { MenuIcon, CloseIcon } from '../ui/Icons'
import Link from '../ui/Link'
import { nav, homeSections } from '../../data/nav'
import { usePath } from '../../lib/router'
import { ease, easeOut } from '../../lib/motion'

// Clear over the opening frame, solid after it. It steps aside while the visitor scrolls down, so
// the pinned scenes get the whole screen, and comes back on the way up or when a key focuses it.
export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const [away, setAway] = useState(false)
  const path = usePath()
  const section = useActiveSection(homeSections, path)
  const isActive = (n) => (n.page ? path === n.page || path.startsWith(`${n.page}/`) : path === '/' && section === n.section)
  const { t, c: { profile } } = useLang()
  const { scrollY } = useScroll()
  const turn = useRef(0)
  const button = useRef(null)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const before = scrollY.getPrevious() ?? 0
    setSolid(y > 40)
    // a small dead zone, so a trembling finger does not flip it
    if (y > before) { turn.current = Math.max(turn.current, y - 60); if (y > 200 && y - turn.current > 40) setAway(true) } else { turn.current = Math.min(turn.current, y); if (before - y > 4 || y < 200) setAway(false) }
  })

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    const behind = document.querySelectorAll('#main, footer') // Tab stays in the menu
    behind.forEach((e) => { e.inert = true })
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      behind.forEach((e) => { e.inert = false })
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const links = Object.entries(profile.links).filter(([, href]) => href)

  return (
    <header
      onFocus={() => setAway(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-emph ${away && !open ? '-translate-y-[110%]' : ''}`}
    >
      <div className={`relative z-10 transition-colors duration-200 ${solid || open ? 'bg-canvas' : ''}`}>
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link to="/" onClick={() => setOpen(false)} className="flex min-h-11 items-center text-lg font-bold tracking-tight">Akbar Imron</Link>

          <nav aria-label={t('nav.main')} className="hidden items-center lg:flex">
            {nav.map((n) => (
              <Link
                key={n.key}
                to={n.to}
                aria-current={isActive(n) ? (n.page ? 'page' : 'true') : undefined}
                className="press group relative inline-flex min-h-11 items-center px-3 text-[0.95rem] xl:px-4"
              >
                <span className={isActive(n) ? 'font-bold' : 'group-hover:text-royal'}>{t(`nav.${n.key}`)}</span>
                {isActive(n) && <motion.span layoutId="nav-bar" transition={{ duration: 0.45, ease }} className="absolute inset-x-3 bottom-1 h-[4px] bg-royal xl:inset-x-4" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-3">
            <LanguageSwitch className="max-lg:hidden" />
            <a href="#contact" onClick={() => setOpen(false)} className="press inline-flex min-h-11 items-center rounded-[4px] bg-ink px-4 text-sm font-semibold text-canvas hover:bg-royal sm:px-5">{t('nav.contact')}</a>
            <button
              ref={button}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="press inline-flex min-h-11 items-center gap-2 px-2 font-semibold lg:hidden"
            >
              {open ? <CloseIcon /> : <MenuIcon />} {open ? t('nav.close') : t('nav.menu')}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label={t('nav.mobile')}
            initial={{ y: '-100%' }}
            animate={{ y: 0, transition: { duration: 0.5, ease } }}
            exit={{ y: '-100%', transition: { duration: 0.28, ease: easeOut } }}
            className="absolute inset-x-0 top-0 flex h-dvh flex-col overflow-y-auto border-b-[14px] border-royal bg-canvas pb-6 pt-20 lg:hidden"
          >
            <ul className="wrap flex-1">
              {nav.map((n, i) => (
                <motion.li key={n.key} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1, transition: { duration: 0.5, ease, delay: 0.12 + i * 0.045 } }}>
                  <Link
                    to={n.to}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(n) ? 'page' : undefined}
                    className={`press flex min-h-[3.4rem] items-center text-[clamp(1.9rem,8.4vw,2.7rem)] leading-none tracking-tight ${isActive(n) ? 'font-extrabold text-royal' : 'font-medium'}`}
                  >
                    {t(`nav.${n.key}`)}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="wrap mt-6 flex flex-wrap items-center gap-x-5">
              <LanguageSwitch className="-ml-2" />
              {links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-body">{name}</a>)}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
