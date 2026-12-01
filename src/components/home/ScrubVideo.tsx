'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

import { useMotion } from '@/components/motion/MotionProvider'

/** The clip stops just short of its end, where some browsers show a blank frame. */
const END_MARGIN_SECONDS = 0.05
/** Seeks closer together than one frame are skipped. */
const FRAME_SECONDS = 1 / 30

interface ScrubVideoProps {
  src: string
  /** Describes the clip for screen-reader users. */
  label: string
  /** Position of this clip among the clips of its chapter, starting at 0. */
  index: number
  count: number
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * How far through its clip a video should be, 0 to 1, for the current scroll position.
 *
 * In a pinned chapter the cards stand still, so the chapter's own scroll progress is
 * shared out between the clips and they play one after another. In a chapter that
 * scrolls normally, each clip follows its own journey up the screen.
 */
function scrollProgress(video: HTMLVideoElement, index: number, count: number): number {
  const chapter = video.closest<HTMLElement>('[data-chapter]')
  const viewportHeight = window.innerHeight

  const pinned =
    chapter?.classList.contains('chapter--pin') && !chapter.classList.contains('chapter--overflowing')
  if (chapter && pinned) {
    const box = chapter.getBoundingClientRect()
    const scene = Math.max(box.height - viewportHeight, 1)
    return clamp01(clamp01(-box.top / scene) * count - index)
  }

  // From the clip entering near the bottom of the screen to it leaving near the top.
  const box = video.getBoundingClientRect()
  const start = viewportHeight * 0.9
  const end = viewportHeight * 0.1 - box.height
  return clamp01((start - box.top) / (start - end))
}

/**
 * A silent clip whose playback is driven by scrolling instead of time: scrolling down
 * plays it forward, scrolling up plays it back. With motion off it is an ordinary
 * paused video with controls.
 */
export function ScrubVideo({ src, label, index, count }: ScrubVideoProps) {
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const { tier } = useMotion()
  const motionEnabled = tier !== null && tier !== 'static'

  useEffect(() => {
    const element = video.current
    if (!element) return

    if (!motionEnabled) {
      element.controls = tier === 'static'
      return
    }
    element.controls = false

    // Scrubbing needs the whole clip; start fetching it a screen before it is needed.
    const preloader = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        element.preload = 'auto'
        preloader.disconnect()
      },
      { rootMargin: '100% 0px' },
    )
    preloader.observe(element)

    // Measuring the page every frame is only worth it while the clip can be seen.
    let onScreen = false
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting)
    })
    watcher.observe(element)

    const scrub = () => {
      if (!onScreen) return
      const progress = scrollProgress(element, index, count)
      if (bar.current) bar.current.style.transform = `scaleX(${progress.toFixed(3)})`

      if (!Number.isFinite(element.duration)) return
      const target = progress * Math.max(element.duration - END_MARGIN_SECONDS, 0)
      // One seek at a time: asking again before the last one lands only makes the picture stutter.
      if (element.seeking || Math.abs(element.currentTime - target) < FRAME_SECONDS) return
      element.currentTime = target
    }

    gsap.ticker.add(scrub)
    return () => {
      gsap.ticker.remove(scrub)
      preloader.disconnect()
      watcher.disconnect()
    }
  }, [motionEnabled, tier, index, count])

  return (
    <div className="relative">
      <video
        ref={video}
        src={src}
        aria-label={label}
        muted
        playsInline
        preload="metadata"
        className="aspect-video w-full bg-mist object-cover"
      />
      {/* Shows how far the scroll has played the clip. */}
      <div
        ref={bar}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 [background:var(--brand-gradient)] rtl:origin-right"
      />
    </div>
  )
}
