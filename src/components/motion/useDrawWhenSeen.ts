'use client'

import { useEffect, type RefObject } from 'react'

import { drawWithin } from './effects'
import { useMotion } from './MotionProvider'

/**
 * Draws the line icons inside a `data-draw-group` element as if by pen, once it scrolls into
 * view. Returns whether motion is on, for callers that add further pointer effects.
 *
 * The icons' hidden state is in globals.css; this only reports when they are drawn.
 */
export function useDrawWhenSeen(group: RefObject<HTMLElement | null>): boolean {
  const { tier } = useMotion()
  const motionEnabled = tier !== null && tier !== 'static'

  useEffect(() => {
    const root = group.current
    if (!root || !motionEnabled || root.dataset.drawn !== undefined) return

    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        watcher.disconnect()
        // The strokes stay hidden until the pen is on the paper, so the finished icons never flash first.
        void drawWithin(root).then(() => {
          root.dataset.drawn = ''
        })
      },
      // Matches the flow chapters' own reveal, so the icons are drawn as their cards rise in.
      { rootMargin: '0px 0px -15% 0px' },
    )
    watcher.observe(root)
    return () => watcher.disconnect()
  }, [group, motionEnabled])

  return motionEnabled
}
