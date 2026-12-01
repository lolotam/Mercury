import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContactDetails } from '@/components/layout/ContactDetails'
import { StoryDriver } from '@/components/motion/StoryDriver'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Chapter } from '@/components/ui/Chapter'
import { getAboutContent, getSiteSettings } from '@/content/queries'
import { isEnabledLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/get-dictionary'

interface PageParams {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale } = await params
  if (!isEnabledLocale(locale)) return {}

  const content = await getAboutContent(locale)
  return { title: content.hero.label, description: content.hero.intro }
}

export default async function AboutPage({ params }: PageParams) {
  const { locale } = await params
  if (!isEnabledLocale(locale)) notFound()

  const [content, settings] = await Promise.all([getAboutContent(locale), getSiteSettings(locale)])
  const dictionary = getDictionary(locale)

  return (
    <>
      <Chapter id="about-hero" mode="flow" labelledBy="about-hero-title">
        <div className="shell">
          <div className="max-w-[40rem] desk:max-w-[38rem]">
            <p className="eyebrow" data-reveal>
              {content.hero.label}
            </p>
            <h1 id="about-hero-title" className="display-xl mt-5" data-reveal>
              {content.hero.title}
            </h1>
            <p className="lead mt-6" data-reveal>
              {content.hero.intro}
            </p>
          </div>
        </div>
      </Chapter>

      <Chapter id="about-story" mode="flow" backdrop="glass" labelledBy="about-story-title" panelClassName="min-h-[80svh] items-center">
        <div className="shell flex desk:justify-end">
          <div className="max-w-[40rem] desk:max-w-[36rem]">
            <h2 id="about-story-title" className="display-lg" data-reveal>
              {content.story.title}
            </h2>
            {content.story.paragraphs.map((paragraph, index) => (
              <p key={index} className="lead mt-5" data-reveal>
                {paragraph.text}
              </p>
            ))}
          </div>
        </div>
      </Chapter>

      <Chapter
        id="about-services"
        mode="flow"
        backdrop="ripples"
        labelledBy="about-services-title"
        panelClassName="min-h-[80svh] items-center"
      >
        <div className="shell">
          <h2 id="about-services-title" className="display-lg" data-reveal>
            {content.services.title}
          </h2>
          <ol className="mt-8 grid gap-4 tab:grid-cols-3">
            {content.services.items.map((service, index) => (
              <li key={index} className="card p-6" data-reveal>
                <span aria-hidden="true" className="gradient-text font-display text-3xl font-semibold">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="display-md mt-3">{service.title}</h3>
                <p className="mt-2 text-ink-soft">{service.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Chapter>

      <Chapter
        id="about-location"
        mode="flow"
        labelledBy="about-location-title"
        panelClassName="min-h-[80svh] items-center"
      >
        <div className="shell grid gap-8 desk:grid-cols-2">
          <div className="max-w-[36rem]">
            <h2 id="about-location-title" className="display-lg" data-reveal>
              {content.location.title}
            </h2>
            <p className="lead mt-5" data-reveal>
              {content.location.body}
            </p>
            <div className="card mt-8 p-6" data-reveal>
              <ContactDetails settings={settings} labels={dictionary.contact} />
            </div>
            <div className="mt-10" data-reveal>
              <h3 className="display-md">{content.cta.title}</h3>
              <p className="mt-2 text-ink-soft">{content.cta.body}</p>
              <div className="mt-5">
                <ArrowLink href={`/${locale}#contact`} variant="primary">
                  {content.cta.button}
                </ArrowLink>
              </div>
            </div>
          </div>
        </div>
      </Chapter>

      <StoryDriver story="about" />
    </>
  )
}
