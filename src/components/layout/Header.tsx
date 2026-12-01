'use client'

import clsx from 'clsx'
import { Menu, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useMotion } from '@/components/motion/MotionProvider'
import type { LocaleCode } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries/en'

import { getNavLinks } from './nav-links'

interface HeaderProps {
  locale: LocaleCode
  labels: Dictionary['nav']
}

export function Header({ locale, labels }: HeaderProps) {
  const pathname = usePathname()
  const { lenis, layout } = useMotion()
  // Remembering the page the menu was opened on closes it by itself when the visitor navigates.
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null)
  // The menu belongs to phone and tablet widths; widening the window to desktop closes it,
  // or it would keep the page from scrolling with its own button hidden.
  const menuOpen = menuOpenedOn === pathname && layout !== 'desktop'
  // Closed that way, it stays closed: without forgetting it here, narrowing the window
  // again (or coming back to the page) would open the menu by itself.
  if (menuOpenedOn !== null && !menuOpen) setMenuOpenedOn(null)
  const setMenuOpen = (open: boolean) => setMenuOpenedOn(open ? pathname : null)
  const { home, pages: links, contact } = getNavLinks(locale, labels)

  // While the menu covers the page, the page behind it must not scroll, and Escape closes it.
  useEffect(() => {
    if (!menuOpen) return

    lenis?.stop()
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpenedOn(null)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen, lenis])

  const isCurrent = (href: string) => !href.includes('#') && pathname === href

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 tab:px-6">
      <div className="mx-auto flex h-[3.75rem] max-w-[78rem] items-center justify-between gap-4 rounded-full border border-line bg-white ps-4 pe-2 shadow-[0_8px_30px_-18px_rgba(14,42,56,0.45)]">
        <Link href={home} aria-label={labels.homeLink} className="flex h-11 shrink-0 items-center gap-2">
          <Image
            src="/brand/mercury-mark.png"
            alt=""
            width={152}
            height={246}
            priority
            className="h-10 w-auto"
          />
          <Image
            src="/brand/mercury-wordmark.png"
            alt=""
            width={820}
            height={143}
            priority
            className="h-7 w-auto tab:h-8"
          />
        </Link>

        <nav aria-label={labels.main} className="hidden desk:block">
          <ul className="flex items-center gap-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? 'page' : undefined}
                  className={clsx(
                    'flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-semibold transition-colors hover:bg-mist',
                    isCurrent(href) ? 'text-steel-deep' : 'text-ink',
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link href={contact.href} className="button button--primary hidden tab:inline-flex">
            {contact.label}
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-ink hover:bg-mist desk:hidden"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? labels.closeMenu : labels.openMenu}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="site-menu"
          aria-label={labels.main}
          className="mx-auto mt-2 max-w-[78rem] rounded-3xl border border-line bg-white p-3 shadow-[0_20px_60px_-24px_rgba(14,42,56,0.55)] desk:hidden"
        >
          <ul>
            {[...links, contact].map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center rounded-2xl px-4 font-display text-lg font-semibold text-ink hover:bg-mist"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
