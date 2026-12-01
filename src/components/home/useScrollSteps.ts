'use client'

import gsap from 'gsap'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { useMotion } from '@/components/motion/MotionProvider'

import { middleOfStep, stepAt, type ScrollStep } from './capability-steps'

interface PinnedScene {
  /** Scroll position at which the chapter's panel sticks, in pixels. */
  start: number
  /** How far the page scrolls while the panel is stuck, in pixels. */
  length: number
}

/**
 * The stretch of scroll over which a chapter's panel is stuck, or null when the chapter
 * scrolls normally: it is not a pinned chapter, or its content was too tall to pin.
 */
function pinnedScene(chapter: HTMLElement): PinnedScene | null {
  if (!chapter.classList.contains('chapter--pin') || chapter.classList.contains('chapter--overflowing')) {
    return null
  }
  const box = chapter.getBoundingClientRect()
  // The panel is not always as tall as the window (phone browser bars slide in and out).
  const panelHeight = chapter.querySelector<HTMLElement>(':scope > .chapter__panel')?.offsetHeight
  return {
    start: box.top + window.scrollY,
    length: Math.max(box.height - (panelHeight ?? window.innerHeight), 1),
  }
}

/** How far through its pinned scene a chapter is, 0 to 1, or null when it is not pinned. */
export function pinnedProgress(chapter: HTMLElement): number | null {
  const scene = pinnedScene(chapter)
  if (!scene) return null
  return Math.min(Math.max((window.scrollY - scene.start) / scene.length, 0), 1)
}

export interface ScrollSteps {
  /** The step the scroll is in, or null while the chapter is not playing by scroll. */
  active: number | null
  /** Scrolls the page to the middle of a step. */
  goTo: (index: number) => void
}

/**
 * Plays a pinned chapter as `count` steps, one after another, as the page scrolls.
 *
 * Scrolling is the only state: `goTo` moves the page rather than remembering a choice, so
 * what is shown always agrees with where the page is. `onFrame` runs every frame the
 * chapter is on screen and pinned, for effects too fine-grained for a render.
 */
export function useScrollSteps(
  root: RefObject<HTMLElement | null>,
  count: number,
  onFrame?: (step: ScrollStep) => void,
): ScrollSteps {
  const { tier, lenis } = useMotion()
  const motionEnabled = tier !== null && tier !== 'static'
  const [active, setActive] = useState<number | null>(null)

  const frame = useRef(onFrame)
  useEffect(() => {
    frame.current = onFrame
  })

  useEffect(() => {
    const chapter = root.current?.closest<HTMLElement>('[data-chapter]')
    if (!chapter || !motionEnabled || count <= 0) return

    // Measuring the page every frame is only worth it while the chapter can be seen.
    let onScreen = false
    const watcher = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries.at(-1)?.isIntersecting)
    })
    watcher.observe(chapter)

    let shown: number | null = null
    const tick = () => {
      if (!onScreen) return
      const progress = pinnedProgress(chapter)
      const step = progress === null ? null : stepAt(progress, count)

      const next = step ? step.active : null
      if (next !== shown) {
        shown = next
        setActive(next)
      }
      if (step) frame.current?.(step)
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      watcher.disconnect()
    }
  }, [root, count, motionEnabled])

  const goTo = (index: number) => {
    const chapter = root.current?.closest<HTMLElement>('[data-chapter]')
    const scene = chapter ? pinnedScene(chapter) : null
    if (!scene) return

    const top = scene.start + middleOfStep(index, count) * scene.length
    if (lenis) lenis.scrollTo(top)
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  // With motion switched off nothing plays by scroll, whatever the last frame said.
  return { active: motionEnabled ? active : null, goTo }
}
