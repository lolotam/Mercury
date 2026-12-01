import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CoreValues } from '@/components/mission-vision/CoreValues'
import { StoryDriver } from '@/components/motion/StoryDriver'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Chapter } from '@/components/ui/Chapter'
import { getHomeContent, getMissionVisionContent } from '@/content/queries'
import type { TitledText } from '@/content/types'
import { isEnabledLocale } from '@/i18n/config'

interface PageParams {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale } = await params
  if (!isEnabledLocale(locale)) return {}

  const content = await getMissionVisionContent(locale)
  return { title: content.hero.label, description: content.hero.intro }
}

interface StatementChapterProps {
  id: string
  statement: TitledText
  /** Which side the text sits on at desktop width; the capsule takes the other. */
  side: 'start' | 'end'
  backdrop?: 'ribbon' | 'ripples'
}

function StatementChapter({ id, statement, side, backdrop }: StatementChapterProps) {
  return (
    <Chapter id={id} mode="flow" backdrop={backdrop} labelledBy={`${id}-title`} panelClassName="min-h-[85svh] items-center">
      <div className={`shell flex ${side === 'end' ? 'desk:justify-end' : ''}`}>
        <div className="max-w-[40rem] desk:max-w-[36rem]">
          <h2 id={`${id}-title`} className="eyebrow" data-reveal>
            {statement.title}
          </h2>
          {/* A statement runs to a few sentences, so it is set a size below the page's headings. */}
          <p className="display-md mt-5" data-reveal>
            {statement.body}
          </p>
        </div>
      </div>
    </Chapter>
  )
}

export default async function MissionVisionPage({ params }: PageParams) {
  const { locale } = await params
  if (!isEnabledLocale(locale)) notFound()

  const [content, home] = await Promise.all([getMissionVisionContent(locale), getHomeContent(locale)])

  return (
    <>
      <Chapter id="mv-hero" mode="flow" labelledBy="mv-hero-title">
        <div className="shell">
          <div className="max-w-[40rem] desk:max-w-[38rem]">
            <p className="eyebrow" data-reveal>
              {content.hero.label}
            </p>
            <h1 id="mv-hero-title" className="display-xl mt-5" data-reveal>
              {content.hero.title}
            </h1>
            <p className="lead mt-6" data-reveal>
              {content.hero.intro}
            </p>
          </div>
        </div>
      </Chapter>

      <StatementChapter id="mv-mission" statement={content.mission} side="end" backdrop="ribbon" />
      <StatementChapter id="mv-vision" statement={content.vision} side="start" backdrop="ripples" />

      <Chapter id="mv-values" mode="flow" labelledBy="mv-values-title" panelClassName="min-h-[80svh] items-center">
        <div className="shell">
          {/* Kept to one column of reading width; on desktops the capsule stands beside it. */}
          <div className="max-w-[44rem]">
            <h2 id="mv-values-title" className="display-lg" data-reveal>
              {content.values.title}
            </h2>
            <div className="mt-8">
              <CoreValues items={content.values.items} />
            </div>
            <div className="mt-10" data-reveal>
              <ArrowLink href={`/${locale}#contact`} variant="primary">
                {home.hero.primaryCta}
              </ArrowLink>
            </div>
          </div>
        </div>
      </Chapter>

      <StoryDriver story="mission-vision" />
    </>
  )
}
