import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent } from '@/content/types'

import { Capabilities } from './Capabilities'

export function CapabilitiesChapter({ content }: { content: HomeContent['capabilities'] }) {
  return (
    <Chapter id="capabilities" mode="flow" labelledBy="capabilities-title" panelClassName="items-center">
      <div className="shell">
        <div className="max-w-[44rem]">
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="capabilities-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-5" data-reveal>
            {content.intro}
          </p>
        </div>
        <Capabilities items={content.items} />
      </div>
    </Chapter>
  )
}
