import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent, PartnerContent } from '@/content/types'
import type { Dictionary } from '@/i18n/dictionaries/en'

interface PartnersChapterProps {
  content: HomeContent['partners']
  partners: PartnerContent[]
  dictionary: Dictionary
}

function PartnerCard({ partner, dictionary }: { partner: PartnerContent; dictionary: Dictionary }) {
  return (
    <a
      data-partner-card
      href={partner.website}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${dictionary.partners.visit} ${partner.name} ${dictionary.a11y.opensInNewTab}`}
      title={partner.description || undefined}
      className="card partner-card"
    >
      {partner.logoUrl ? (
        // Logos are small files in mixed formats, including SVG, served as stored.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={partner.logoUrl} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="font-display text-sm font-semibold tab:text-base">{partner.name}</span>
      )}
      <span className="hidden text-xs font-semibold text-ink-soft tab:block">
        {partner.name} · {partner.country}
      </span>
    </a>
  )
}

/**
 * The partner logo wall. With motion on, each card appears as its light orb
 * lands on it (see StoryDriver); with motion off the cards are simply there.
 */
export function PartnersChapter({ content, partners, dictionary }: PartnersChapterProps) {
  return (
    <Chapter
      id="partners"
      span={2.1}
      labelledBy="partners-title"
      panelClassName="items-end tab:items-center"
    >
      <div className="shell">
        {/* The heading leaves the top-right corner free for the capsule that pours the orbs. */}
        <div className="max-w-[30rem] pe-24 tab:max-w-[36rem] tab:pe-0">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="partners-title" className="display-lg mt-4" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-3 hidden tab:block" data-reveal>
            {content.body}
          </p>
        </div>

        <ul className="mt-5 grid grid-cols-3 gap-2 tab:mt-8 tab:gap-4 desk:grid-cols-5">
          {partners.map((partner) => (
            <li key={partner.id}>
              <PartnerCard partner={partner} dictionary={dictionary} />
            </li>
          ))}
        </ul>
      </div>
    </Chapter>
  )
}
