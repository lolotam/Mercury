'use client'

import { useEffect, useRef, useState } from 'react'

import type { StoryId } from '@/stage/stories'

import { useMotion } from './MotionProvider'
import { createStoryController } from './story-controller'

export interface ChapterLink {
  id: string
  label: string
}

interface StoryDriverProps {
  story: StoryId
  /** Chapters offered in the side-dot navigation. Omit for pages without it. */
  chapterLinks?: ChapterLink[]
  navigationLabel?: string
}

/**
 * Runs a page's scroll story while motion is on, and renders the side-dot
 * navigation for it. The work itself is in `createStoryController`.
 */
export function StoryDriver({ story, chapterLinks = [], navigationLabel }: StoryDriverProps) {
  const { tier, layout, lenis } = useMotion()
  const [activeChapter, setActiveChapter] = useState('')
  // Kept across controller rebuilds (resize, rotation) so revealed text is not hidden and replayed.
  const revealed = useRef(new Set<string>())
  const motionEnabled = tier !== null && tier !== 'static'

  useEffect(() => {
    // The scroller is created just after motion is known to be on; wait for it rather than build twice.
    if (!motionEnabled || !lenis) return
    return createStoryController({
      story,
      layout,
      lenis,
      revealed: revealed.current,
      onActiveChapter: setActiveChapter,
    })
  }, [motionEnabled, layout, lenis, story])

  if (chapterLinks.length === 0) return null

  const scrollToChapter = (id: string) => {
    const section = document.querySelector<HTMLElement>(`[data-chapter="${id}"]`)
    if (!section) return
    if (lenis) lenis.scrollTo(section)
    else section.scrollIntoView()
  }

  return (
    <nav className="chapter-dots" aria-label={navigationLabel}>
      <ul>
        {chapterLinks.map(({ id, label }) => (
          <li key={id}>
            <button
              type="button"
              className="chapter-dot"
              aria-label={label}
              aria-current={activeChapter === id ? 'true' : undefined}
              onClick={() => scrollToChapter(id)}
            >
              <span className="chapter-dot__label" aria-hidden="true">
                {label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
