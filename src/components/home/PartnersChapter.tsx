import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent, PartnerContent } from '@/content/types'

interface PartnersChapterProps {
  content: HomeContent['partners']
  partners: PartnerContent[]
}

/** A partner's logo and name. It is a picture, not a link: the owner chose not to send visitors away. */
function PartnerCard({ partner }: { partner: PartnerContent }) {
  return (
    <div data-partner-card className="card partner-card">
      {partner.logoUrl ? (
        // Logos are small files in mixed formats, including SVG, served as stored. The
        // caption below names the partner, so the picture itself needs no description.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={partner.logoUrl} alt="" loading="lazy" decoding="async" />
      ) : (
        <span aria-hidden="true" className="font-display text-sm font-semibold tab:text-base">
          {partner.name}
        </span>
      )}
      {/* On phones there is no room to show the caption, but screen readers still get it. */}
      <span className="sr-only text-xs font-semibold text-ink-soft tab:not-sr-only">
        {partner.name} · {partner.country}
      </span>
    </div>
  )
}

/**
 * The partner logo wall. With motion on, each card appears as its light orb
 * lands on it (see StoryDriver); with motion off the cards are simply there.
 */
export function PartnersChapter({ content, partners }: PartnersChapterProps) {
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
              <PartnerCard partner={partner} />
            </li>
          ))}
        </ul>
      </div>
    </Chapter>
  )
}
