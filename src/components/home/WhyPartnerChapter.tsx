import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent } from '@/content/types'

import { PartnerDuties } from './PartnerDuties'

export function WhyPartnerChapter({ content }: { content: HomeContent['whyPartner'] }) {
  return (
    <Chapter id="why-partner" mode="flow" labelledBy="why-partner-title" panelClassName="items-center">
      <div className="shell">
        <div className="max-w-[44rem]">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="why-partner-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-5" data-reveal>
            {content.intro}
          </p>
        </div>
        <PartnerDuties items={content.items} />
      </div>
    </Chapter>
  )
}
