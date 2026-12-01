import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent } from '@/content/types'

import { CapabilityAccordion } from './CapabilityAccordion'

/**
 * "Core capabilities": pinned for several screens, so the capabilities open one after
 * another as the page scrolls (see useScrollSteps). Half a screen of scroll for each.
 */
export function CapabilitiesChapter({ content }: { content: HomeContent['capabilities'] }) {
  const header = (
    <div className="cap-header">
      <p className="eyebrow">{content.label}</p>
      <h2 id="capabilities-title" className="cap-header__title display-lg">
        {content.title}
      </h2>
      <p className="cap-header__intro lead">{content.intro}</p>
    </div>
  )

  return (
    <Chapter
      id="capabilities"
      span={1 + content.items.length / 2}
      labelledBy="capabilities-title"
      panelClassName="items-center"
    >
      <div className="shell">
        <CapabilityAccordion header={header} items={content.items} />
      </div>
    </Chapter>
  )
}
