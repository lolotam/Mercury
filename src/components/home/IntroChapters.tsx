import { ArrowLink } from '@/components/ui/ArrowLink'
import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent, MissionVisionContent } from '@/content/types'
import type { LocaleCode } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries/en'
import { Flag } from '@/stage/flags'

import { CapsuleArt } from './CapsuleArt'

interface HeroChapterProps {
  locale: LocaleCode
  content: HomeContent['hero']
}

export function HeroChapter({ locale, content }: HeroChapterProps) {
  return (
    <Chapter id="hero" span={1.5} labelledBy="hero-title">
      <div className="shell">
        {/* Wide enough on desktops for the slogan's second sentence to stay on one line, clear of the capsule. */}
        <div className="max-w-[40rem] desk:max-w-[44rem]">
          <p className="eyebrow" data-reveal>
            {content.eyebrow}
          </p>
          <h1 id="hero-title" className="display-xl mt-5" data-reveal>
            {content.title}
          </h1>
          <p className="lead mt-5 max-w-[34rem] tab:mt-6" data-reveal>
            {content.subtitle}
          </p>
          <div className="mt-7 flex flex-wrap gap-3" data-reveal>
            <ArrowLink href={`/${locale}#contact`} variant="primary">
              {content.primaryCta}
            </ArrowLink>
            <ArrowLink href={`/${locale}#partners`} variant="ghost">
              {content.secondaryCta}
            </ArrowLink>
          </div>
        </div>
      </div>
      <CapsuleArt />
    </Chapter>
  )
}

interface AboutChapterProps {
  locale: LocaleCode
  content: HomeContent['about']
}

export function AboutChapter({ locale, content }: AboutChapterProps) {
  return (
    <Chapter id="about" span={1.5} labelledBy="about-title">
      {/* On desktops the capsule stands on the left, so the text moves to the right. */}
      <div className="shell flex desk:justify-end">
        <div className="max-w-[38rem] desk:max-w-[34rem]">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="about-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-5" data-reveal>
            {content.body}
          </p>
          <div className="mt-5" data-reveal>
            <ArrowLink href={`/${locale}/about`} variant="text">
              {content.cta}
            </ArrowLink>
          </div>
        </div>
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
