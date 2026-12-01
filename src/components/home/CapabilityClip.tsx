'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

import { useMotion } from '@/components/motion/MotionProvider'

import { stepAt } from './capability-steps'
import { pinnedProgress } from './useScrollSteps'

/** The clip stops just short of its end, where some browsers show a blank frame. */
const END_MARGIN_SECONDS = 0.05
/** Seeks closer together than one frame are skipped. */
const FRAME_SECONDS = 1 / 30

interface CapabilityClipProps {
  src: string
  /** Describes the clip for screen-reader users. */
  label: string
  /** Position of this clip among the steps of its chapter, starting at 0. */
  index: number
  count: number
  /** The step now showing, or null while the chapter is not playing by scroll. */
  activeStep: number | null
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * How far through its clip a video should be, 0 to 1, or null when it should be left alone.
 *
 * In a pinned chapter only the clip of the step now showing plays, by that step's own
 * progress. In a chapter that scrolls normally, each clip follows its own journey up the
 * screen.
 */
function clipProgress(video: HTMLVideoElement, index: number, count: number): number | null {
  const chapter = video.closest<HTMLElement>('[data-chapter]')
  const chapterProgress = chapter ? pinnedProgress(chapter) : null
  if (chapterProgress !== null) {
    const step = stepAt(chapterProgress, count)
    return step.active === index ? step.local : null
  }

  // From the clip entering near the bottom of the screen to it leaving near the top.
  const box = video.getBoundingClientRect()
  const viewportHeight = window.innerHeight
  const start = viewportHeight * 0.9
  const end = viewportHeight * 0.1 - box.height
  return clamp01((start - box.top) / (start - end))
}

/**
 * A silent clip whose playback is driven by scrolling instead of time: scrolling down
 * plays it forward, scrolling up plays it back. With motion off it is an ordinary
 * paused video with controls.
 */
export function CapabilityClip({ src, label, index, count, activeStep }: CapabilityClipProps) {
  const video = useRef<HTMLVideoElement>(null)
  const { tier } = useMotion()
  const motionEnabled = tier !== null && tier !== 'static'
  // With motion off for good, the clip is an ordinary video the visitor plays by hand.
  const showControls = tier === 'static'

  const steppedByScroll = activeStep !== null
  // Scrubbing needs the whole clip. In a stepped chapter that is the clip now showing and
  // the one after it; fetching all of them at once would be several megabytes.
  const neededSoon = steppedByScroll && (index === activeStep || index === activeStep + 1)

  // Depends on motion being on or off, not on the tier itself: a step down in 3D quality
  // half-way through a clip must not restart its scrubbing.
  useEffect(() => {
    const element = video.current
    if (!element) return

    if (!motionEnabled) {
      element.controls = showControls
      return
    }
    element.controls = false

    // Several changes can arrive together; the last one is how things stand now.
    let onScreen = false
    const watcher = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries.at(-1)?.isIntersecting)
    })
    watcher.observe(element)

    const scrub = () => {
      // Nothing to play: the clip is off screen, still loading or failed.
      if (!onScreen || !Number.isFinite(element.duration)) return

      const progress = clipProgress(element, index, count)
      if (progress === null) return

      const target = progress * Math.max(element.duration - END_MARGIN_SECONDS, 0)
      // One seek at a time: asking again before the last one lands only makes the picture stutter.
      if (element.seeking || Math.abs(element.currentTime - target) < FRAME_SECONDS) return
      element.currentTime = target
    }

    gsap.ticker.add(scrub)
    return () => {
      gsap.ticker.remove(scrub)
      watcher.disconnect()
    }
  }, [motionEnabled, showControls, index, count])

  // Where the chapter scrolls normally, each clip starts loading a screen before it is needed.
  useEffect(() => {
    const element = video.current
    if (!element || !motionEnabled || steppedByScroll) return

    const preloader = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        element.preload = 'auto'
        preloader.disconnect()
      },
      { rootMargin: '100% 0px' },
    )
    preloader.observe(element)
    return () => preloader.disconnect()
  }, [motionEnabled, steppedByScroll])

  return (
    <video
      ref={video}
      src={src}
      aria-label={label}
      muted
      playsInline
      preload={neededSoon ? 'auto' : 'metadata'}
      className="cap-clip"
    />
  )
}
