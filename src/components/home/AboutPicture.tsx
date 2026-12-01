'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

import { useMotion } from '@/components/motion/MotionProvider'
import type { ImageContent } from '@/content/types'

/** How far, in pixels, the picture drifts inside its frame over the whole chapter. */
const DRIFT = 48

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * The picture beside "Who we are". The frame is wiped open by the chapter's reveal (see
 * `[data-unveil]` in globals.css); while the chapter scrolls past, the picture drifts slowly
 * inside the frame. The chapter is pinned, so the drift follows the chapter's own scroll
 * progress rather than where the frame sits on screen.
 */
export function AboutPicture({ image, className }: { image: ImageContent; className?: string }) {
  const frame = useRef<HTMLElement>(null)
  const picture = useRef<HTMLImageElement>(null)
  const { tier } = useMotion()
  const motionEnabled = tier !== null && tier !== 'static'

  useEffect(() => {
    const figure = frame.current
    const img = picture.current
    const chapter = figure?.closest<HTMLElement>('[data-chapter]')
    if (!figure || !img || !chapter || !motionEnabled) return

    let onScreen = false
    const watcher = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries.at(-1)?.isIntersecting)
    })
    watcher.observe(figure)

    let written = ''
    const drift = () => {
      if (!onScreen) return
      const box = chapter.getBoundingClientRect()
      const travel = Math.max(box.height - window.innerHeight, 1)
      const progress = clamp01(-box.top / travel)
      const offset = `${((0.5 - progress) * DRIFT).toFixed(1)}px`
      if (offset === written) return
      written = offset
      img.style.translate = `0 ${offset}`
    }

    gsap.ticker.add(drift)
    return () => {
      gsap.ticker.remove(drift)
      watcher.disconnect()
      img.style.translate = ''
    }
  }, [motionEnabled])

  return (
    <figure ref={frame} className={`about-picture ${className ?? ''}`} data-unveil>
      {/* A plain img, like the partner logos: the picture may be an editor's upload, served as stored. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={picture}
        src={image.url}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
      />
    </figure>
  )
}
