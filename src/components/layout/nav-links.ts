import type { LocaleCode } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries/en'

export interface NavLink {
  href: string
  label: string
}

/** The site's navigation, shared by the header and the footer. */
export function getNavLinks(locale: LocaleCode, labels: Dictionary['nav']) {
  const home = `/${locale}`
  const pages: NavLink[] = [
    { href: home, label: labels.home },
    { href: `${home}/about`, label: labels.about },
    { href: `${home}/mission-vision`, label: labels.missionVision },
    { href: `${home}#partners`, label: labels.partners },
  ]
  const contact: NavLink = { href: `${home}#contact`, label: labels.contact }

  return { home, pages, contact }
}
