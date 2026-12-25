import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { CloseIcon } from './Icons'
import { ease, easeOut } from '../../lib/motion'
import { useLang } from '../../i18n/context'

export const actionCls = 'textlink press text-royal hover:text-ink'

// Native <dialog>: focus is trapped, Esc closes, and the page behind becomes
// inert without extra code. `actions` sit next to the close button.
// The panel unrolls from the ember bar at its top, and rolls back faster than it came.
export default function Modal({ title, subtitle, actions, onClose, onKeyDown, wide = false, children }) {
  const ref = useRef(null)
  const { t } = useLang()
  const reduce = useReducedMotion()
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const d = ref.current
    // StrictMode runs this effect twice in dev: don't reopen, and don't call
    // close() on cleanup (its `close` event would unmount the dialog right away).
    if (!d.open) d.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  const leave = () => {
    if (reduce) { ref.current.close(); return }
    setLeaving(true)
    setTimeout(() => ref.current?.close(), 190)
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); leave() }}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === ref.current && leave()}
      className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-3 backdrop:bg-ink-deep/80 md:p-8"
    >
      <motion.div
        initial={reduce ? false : { clipPath: 'inset(0% 0% 100% 0%)', y: -28 }}
        animate={leaving ? { clipPath: 'inset(0% 0% 100% 0%)', y: -28 } : { clipPath: 'inset(0% 0% 0% 0%)', y: 0 }}
        transition={leaving ? { duration: 0.18, ease: easeOut } : { duration: 0.6, ease }}
        className={`mx-auto flex max-h-full w-full flex-col overflow-hidden rounded-b-[6px] border-t-[14px] border-royal bg-surface text-ink ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}
      >
        <header className="flex flex-wrap items-start gap-x-6 gap-y-1 border-b-2 border-mist p-5 md:flex-nowrap md:p-7">
          <div className="min-w-0 flex-1 basis-0">
            <h3 id="modal-title" className="text-[clamp(1.5rem,2.6vw,2.4rem)] font-extrabold leading-[1.05] tracking-[-0.025em] [overflow-wrap:anywhere]">{title}</h3>
            {subtitle && <p className="mt-1.5 leading-snug text-body">{subtitle}</p>}
          </div>
          {/* HP: judul dan tombol tutup di baris atas, tautan turun ke baris sendiri supaya teks tidak terhimpit */}
          <button
            type="button"
            autoFocus
            onClick={leave}
            aria-label={t('close')}
            className="press order-2 -mr-1 -mt-1 grid size-12 shrink-0 place-items-center rounded-[4px] bg-ink text-paper hover:bg-royal md:order-3 md:m-0"
          >
            <CloseIcon />
          </button>
          <div className="order-3 flex w-full flex-wrap items-center gap-x-6 gap-y-1 empty:hidden md:order-2 md:w-auto md:max-w-[45%] md:shrink-0 md:justify-end">
            {actions}
          </div>
        </header>
        {children}
      </motion.div>
    </dialog>
  )
}
