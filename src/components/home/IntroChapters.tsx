import type { CSSProperties } from 'react'

import { ArrowLink } from '@/components/ui/ArrowLink'
import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent, ImageContent, MissionVisionContent, SiteSettingsContent } from '@/content/types'
import type { LocaleCode } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries/en'
import { Flag } from '@/stage/flags'

import { AboutPicture } from './AboutPicture'
import { CapsuleArt } from './CapsuleArt'
import { RisingWords } from './RisingWords'

interface HeroChapterProps {
  locale: LocaleCode
  content: HomeContent['hero']
}

export function HeroChapter({ locale, content }: HeroChapterProps) {
  return (
    <Chapter id="hero" span={1.5} labelledBy="hero-title">
      <div className="shell">
        {/* Narrow enough on desktops for the statement to stay clear of the capsule. */}
        <div className="max-w-[40rem] desk:max-w-[44rem]">
          <p className="eyebrow" data-reveal>
            {content.eyebrow}
          </p>
          <h1
            id="hero-title"
            className="display-statement mt-5"
            aria-label={`${content.title} ${content.titleHighlight}`.trim()}
          >
            <RisingWords text={content.title} />
            {content.titleHighlight && (
              <>
                {' '}
                {/* Marked unveiled by the hero's reveal, which starts its one shimmer (see .statement-word). */}
                <span
                  style={{ '--words': content.titleHighlight.split(/\s+/).length } as CSSProperties}
                  data-unveil
                >
                  <RisingWords text={content.titleHighlight} wordClassName="statement-word" />
                </span>
              </>
            )}
          </h1>
          {content.statement && (
            <p className="hero-statement mt-5 max-w-[36rem] tab:mt-6" data-reveal>
              {content.statement}
            </p>
          )}
          <p className="lead mt-4 max-w-[34rem]" data-reveal>
            {content.subtitle}
          </p>
          <div className="mt-7 flex flex-wrap gap-3" data-reveal>
            <ArrowLink href={`/${locale}#contact`} variant="primary">
              {content.primaryCta}
            </ArrowLink>
          </div>
        </div>
      </div>
      <CapsuleArt />
    </Chapter>
  )
}

interface WhoWeAreChapterProps {
  locale: LocaleCode
  content: HomeContent['about']
  numbers: HomeContent['numbers']
  stats: SiteSettingsContent['stats']
  /** Number of distinct partner countries. */
  countryCount: number
  image: ImageContent
}

/**
 * "Who we are": the text on one side, a picture on the other, the company's figures beneath
 * the text. On desktops the capsule floats in the gap between them; phones leave the picture
 * out, since the capsule already fills the top of the screen there.
 */
export function WhoWeAreChapter({ locale, content, numbers, stats, countryCount, image }: WhoWeAreChapterProps) {
  const figures = [
    { value: stats.partnersCount, label: numbers.partnersLabel },
    { value: stats.brandsCount, label: numbers.brandsLabel },
    { value: countryCount, label: numbers.countriesLabel },
  ].filter((figure) => figure.value > 0)

  return (
    <Chapter id="about" span={1.6} labelledBy="about-title">
      <div className="shell grid items-center gap-8 tab:grid-cols-[minmax(0,1fr)_14rem] desk:grid-cols-[minmax(0,31rem)_1fr_minmax(0,21rem)]">
        <div>
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="about-title" className="display-md mt-5" aria-label={content.title}>
            <RisingWords text={content.title} />
          </h2>
          <p className="lead mt-5" data-reveal>
            {content.body}
          </p>
          <div className="mt-5" data-reveal>
            <ArrowLink href={`/${locale}/about`} variant="text">
              {content.cta}
            </ArrowLink>
          </div>
          {figures.length > 0 && (
            <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-line pt-5 tab:gap-6">
              {figures.map((figure) => (
                <div key={figure.label} className="flex flex-col-reverse" data-reveal>
                  <dt className="mt-1 text-xs font-bold leading-snug text-ink-soft tab:text-sm">{figure.label}</dt>
                  {/* The final number is in the markup; the count-up animation replays it from zero. */}
                  <dd
                    className="gradient-text font-display text-[clamp(2.2rem,5vw,3.75rem)] font-semibold leading-none tracking-tight"
                    data-count-to={figure.value}
                  >
                    {figure.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <AboutPicture image={image} className="hidden tab:block desk:col-start-3" />
      </div>
    </Chapter>
  )
}

interface ReachChapterProps {
  content: HomeContent['reach']
  /** Distinct partner countries, in partner order. */
  countries: string[]
  labels: Dictionary['reach']
}

export function ReachChapter({ content, countries, labels }: ReachChapterProps) {
  return (
    <Chapter id="reach" span={2.2} tone="dark" labelledBy="reach-title">
      <div className="shell">
        <div className="max-w-[36rem] desk:max-w-[31rem]">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="reach-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-5" data-reveal>
            {content.body}
          </p>
          {countries.length > 0 && (
            // While the 3D globe is showing, it names these countries itself, so this list is
            // kept for screen readers only (see .reach-countries in globals.css).
            <div className="reach-countries mt-6" data-reveal>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-frost-soft">
                {labels.countriesHeading}
              </h3>
              <ul className="mt-3 flex flex-wrap items-center gap-2">
                {countries.map((country) => (
                  <li
                    key={country}
                    className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-sm font-semibold"
                  >
                    <Flag country={country} className="h-3 w-[18px] rounded-[2px]" />
                    {country}
                  </li>
                ))}
                <li aria-hidden="true" className="px-1 text-ember">
                  →
                </li>
                <li className="rounded-full bg-ember px-3 py-1 text-sm font-bold text-night">
                  {labels.destination}
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </Chapter>
  )
}

interface PurposeChapterProps {
  locale: LocaleCode
  content: HomeContent['purpose']
  missionVision: MissionVisionContent
}

export function PurposeChapter({ locale, content, missionVision }: PurposeChapterProps) {
  const statements = [missionVision.mission, missionVision.vision]

  return (
    <Chapter id="purpose" span={1.5} labelledBy="purpose-title">
      <div className="shell">
        <div className="max-w-[40rem] desk:max-w-[36rem]">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="purpose-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <div className="mt-6 grid gap-3">
            {statements.map((statement, index) => (
              <article key={index} className="card p-4 tab:p-5" data-reveal>
                <h3 className="font-display text-base font-semibold text-steel-deep">{statement.title}</h3>
                <p className="mt-1 line-clamp-3 text-[0.95rem] leading-relaxed text-ink-soft tab:line-clamp-none">
                  {statement.body}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-4" data-reveal>
            <ArrowLink href={`/${locale}/mission-vision`} variant="text">
              {content.cta}
            </ArrowLink>
          </div>
        </div>
      </div>
    </Chapter>
  )
}
