import type { Metadata, Viewport } from 'next'
import { Manrope, Sora } from 'next/font/google'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { StageCanvas } from '@/components/motion/StageCanvas'
import { getPartners, getSiteSettings } from '@/content/queries'
import { getLocaleDirection, isEnabledLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/get-dictionary'

import '../globals.css'

// Pages read the CMS on every request, so an edit in the admin panel is live at once.
export const dynamic = 'force-dynamic'

const sora = Sora({ subsets: ['latin', 'latin-ext'], variable: '--font-sora', display: 'swap' })
const manrope = Manrope({ subsets: ['latin', 'latin-ext'], variable: '--font-manrope', display: 'swap' })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const umamiSrc = process.env.NEXT_PUBLIC_UMAMI_SRC
const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID

// Runs before first paint: marks that scripts work and whether motion is wanted. If the
// app has not started six seconds later (its code failed to load), motion is switched
// off, so no content stays hidden waiting for a reveal that will never come.
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');d.dataset.motion=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on';setTimeout(function(){if(!d.hasAttribute('data-app-ready')){d.dataset.motion='off';d.setAttribute('data-motion-timeout','')}},6000)})()`

interface LocaleParams {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params
  if (!isEnabledLocale(locale)) return {}

  const settings = await getSiteSettings(locale)
  return {
    metadataBase: new URL(siteUrl),
    title: { default: settings.brandName, template: `%s · ${settings.brandName}` },
    description: settings.tagline,
    icons: { icon: '/brand/mercury-icon.png', apple: '/brand/mercury-icon.png' },
    openGraph: {
      type: 'website',
      siteName: settings.brandName,
      title: settings.brandName,
      description: settings.tagline,
      locale,
      images: [{ url: '/brand/og-image.jpg', width: 1200, height: 630, alt: settings.legalName }],
    },
    twitter: { card: 'summary_large_image', images: ['/brand/og-image.jpg'] },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fbfdfe',
}

export default async function LocaleLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const { locale } = await params
  if (!isEnabledLocale(locale)) notFound()

  const [settings, partners] = await Promise.all([getSiteSettings(locale), getPartners(locale)])
  const dictionary = getDictionary(locale)

  return (
    <html
      lang={locale}
      dir={getLocaleDirection(locale)}
      className={`${sora.variable} ${manrope.variable}`}
      // The boot script adds a class and a data attribute before React hydrates.
      suppressHydrationWarning
    >
      <head>
        {/* A plain inline script: it has to run as the page is parsed, before anything is painted. */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {dictionary.a11y.skipToContent}
        </a>
        <MotionProvider>
          <div className="backdrop" aria-hidden="true" />
          <StageCanvas
            origins={partners.map(({ latitude, longitude, country }) => ({ latitude, longitude, country }))}
            destination={settings.address.country}
            brandCount={settings.stats.brandsCount}
          />
          <Header locale={locale} labels={dictionary.nav} />
          <main id="main" className="page-content">
            {children}
          </main>
          <Footer locale={locale} settings={settings} dictionary={dictionary} />
        </MotionProvider>
        {umamiSrc && umamiWebsiteId && (
          <Script src={umamiSrc} data-website-id={umamiWebsiteId} strategy="afterInteractive" />
        )}
      </body>
    </html>
  )
}
