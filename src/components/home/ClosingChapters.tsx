import { InquiryForm } from '@/components/contact/InquiryForm'
import { ContactDetails } from '@/components/layout/ContactDetails'
import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent, SiteSettingsContent } from '@/content/types'
import type { Dictionary } from '@/i18n/dictionaries/en'

interface NumbersChapterProps {
  content: HomeContent['numbers']
  stats: SiteSettingsContent['stats']
  /** Number of distinct partner countries. */
  countryCount: number
}

export function NumbersChapter({ content, stats, countryCount }: NumbersChapterProps) {
  const figures = [
    { value: stats.partnersCount, label: content.partnersLabel },
    { value: stats.brandsCount, label: content.brandsLabel },
    { value: countryCount, label: content.countriesLabel },
  ].filter((figure) => figure.value > 0)

  return (
    <Chapter id="numbers" span={1.7} labelledBy="numbers-title">
      <div className="shell">
        <div className="max-w-[40rem] desk:max-w-[36rem]">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="numbers-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <dl className="mt-7 grid grid-cols-3 gap-3 tab:gap-6">
            {figures.map((figure) => (
              <div key={figure.label} className="flex flex-col-reverse" data-reveal>
                <dt className="mt-1 text-xs font-bold leading-snug text-ink-soft tab:text-sm">{figure.label}</dt>
                {/* The final number is in the markup; the count-up animation replays it from zero. */}
                <dd
                  className="gradient-text font-display text-[clamp(2.6rem,7vw,5rem)] font-semibold leading-none tracking-tight"
                  data-count-to={figure.value}
                >
                  {figure.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Chapter>
  )
}

interface ContactChapterProps {
  content: HomeContent['contact']
  settings: SiteSettingsContent
  dictionary: Dictionary
}

export function ContactChapter({ content, settings, dictionary }: ContactChapterProps) {
  return (
    <Chapter id="contact" mode="flow" labelledBy="contact-title" panelClassName="items-center">
      <div className="shell grid gap-10 desk:grid-cols-[0.9fr_1.1fr] desk:gap-16">
        <div>
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="contact-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-5 max-w-[32rem]" data-reveal>
            {content.body}
          </p>
          <div className="mt-8" data-reveal>
            <ContactDetails settings={settings} labels={dictionary.contact} />
          </div>
        </div>
        <div data-reveal>
          <InquiryForm labels={dictionary.form} />
        </div>
      </div>
    </Chapter>
  )
}
