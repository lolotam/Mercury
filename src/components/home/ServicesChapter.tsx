import { Chapter } from '@/components/ui/Chapter'
import type { AboutContent } from '@/content/types'

import { ScrubVideo } from './ScrubVideo'

/**
 * Abstract clips generated for this site (see README), one per service, in
 * the order of the default services: import, distribution, partnership.
 * A service an editor adds beyond these simply has no clip.
 *
 * The clips are played by scrolling. Where the three cards fit one screen the
 * chapter pins and the clips play one after another; on a phone the cards stack
 * and each clip plays as its card travels up the screen.
 */
const serviceClips = ['/video/import.mp4', '/video/distribution.mp4', '/video/partnership.mp4']

interface ServicesChapterProps {
  content: AboutContent['services']
}

export function ServicesChapter({ content }: ServicesChapterProps) {
  return (
    <Chapter id="services" span={2.4} labelledBy="services-title" panelClassName="items-center">
      <div className="shell">
        <h2 id="services-title" className="display-lg" data-reveal>
          {content.title}
        </h2>
        <ol className="mt-8 grid gap-4 tab:grid-cols-3 tab:gap-5">
          {content.items.map((service, index) => {
            const clip = serviceClips[index]
            return (
              <li key={index} className="card overflow-hidden" data-reveal>
                {clip && <ScrubVideo src={clip} label={service.title} index={index} count={serviceClips.length} />}
                <div className="p-5 tab:p-6">
                  <h3 className="display-md">{service.title}</h3>
                  <p className="mt-2 text-ink-soft">{service.body}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </Chapter>
  )
}
