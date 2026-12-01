import clsx from 'clsx'
import type { CSSProperties, ReactNode } from 'react'

import type { ChapterMode } from '@/stage/story-timeline'

interface ChapterProps {
  /** Also the element id, so `#id` links land on the chapter. Must match a chapter plan in src/stage/stories.ts. */
  id: string
  mode?: ChapterMode
  /** Height of a pinned chapter, in screens. The extra beyond 1 is how long its scene plays. */
  span?: number
  tone?: 'light' | 'dark'
  /**
   * Abstract artwork behind the text. Shown where the 3D capsule is not: on phones and
   * tablets, and on any screen when motion is off.
   */
  backdrop?: 'glass' | 'ribbon' | 'ripples'
  /** Id of the heading that names this chapter. */
  labelledBy: string
  panelClassName?: string
  children: ReactNode
}

/**
 * One chapter of a scroll story. By default the text sits opposite the 3D
 * capsule: at the bottom on phones, at the top on tablets and vertically
 * centred on desktops.
 */
export function Chapter({
  id,
  mode = 'pin',
  span = 1.6,
  tone = 'light',
  backdrop,
  labelledBy,
  panelClassName,
  children,
}: ChapterProps) {
  return (
    <section
      id={id}
      data-chapter={id}
      data-tone={tone}
      aria-labelledby={labelledBy}
      className={clsx('chapter', mode === 'pin' && 'chapter--pin')}
      style={{ '--chapter-span': span } as CSSProperties}
    >
      {backdrop && <div aria-hidden="true" className={`art-backdrop art-backdrop--${backdrop}`} />}
      <div
        data-chapter-panel
        className={clsx('chapter__panel items-end tab:items-start desk:items-center', panelClassName)}
      >
        {children}
      </div>
    </section>
  )
}
