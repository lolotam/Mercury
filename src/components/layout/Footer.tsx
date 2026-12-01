import Image from 'next/image'
import Link from 'next/link'

import type { SiteSettingsContent } from '@/content/types'
import type { LocaleCode } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries/en'

import { ContactDetails } from './ContactDetails'
import { getNavLinks } from './nav-links'

interface FooterProps {
  locale: LocaleCode
  settings: SiteSettingsContent
  dictionary: Dictionary
}

const socialNames = { linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook', x: 'X' } as const

export function Footer({ locale, settings, dictionary }: FooterProps) {
  const { pages, contact } = getNavLinks(locale, dictionary.nav)
  const links = [...pages, contact]
  const socials = (Object.keys(socialNames) as (keyof typeof socialNames)[]).filter(
    (network) => settings.socials[network],
  )

  return (
    <footer data-tone="dark" className="page-content bg-night text-frost">
      <div aria-hidden="true" className="h-1.5 w-full [background:var(--brand-gradient)]" />
      <div className="shell grid gap-12 py-14 desk:grid-cols-[1.3fr_0.7fr_1fr] desk:py-20">
        <div>
          {/* The logo's steel blue and grey need a light ground, so in the dark footer it sits on a white plate. */}
          <div className="inline-block rounded-2xl bg-white p-4">
            <Image
              src="/brand/mercury-lockup-full.png"
              alt={settings.legalName}
              width={920}
              height={184}
              className="h-auto w-[min(100%,22rem)]"
            />
          </div>
          <p className="mt-6 max-w-[26rem] text-frost-soft">{settings.tagline}</p>
        </div>

        <nav aria-label={dictionary.footer.company}>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-frost-soft">
            {dictionary.footer.company}
          </h2>
          <ul className="mt-3">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="flex min-h-11 items-center font-semibold hover:text-ember">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-frost-soft">
            {dictionary.footer.reach}
          </h2>
          <div className="mt-4 text-frost">
            <ContactDetails settings={settings} labels={dictionary.contact} />
          </div>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5">
              {socials.map((network) => (
                <li key={network}>
                  <a
                    href={settings.socials[network]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center font-semibold hover:text-ember"
                  >
                    {socialNames[network]}
                    <span className="sr-only"> {dictionary.a11y.opensInNewTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="shell py-6 text-sm text-frost-soft">
          © {new Date().getFullYear()} {settings.legalName}. {dictionary.footer.rights}
        </p>
      </div>
    </footer>
  )
}
