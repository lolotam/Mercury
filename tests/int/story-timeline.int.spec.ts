import { describe, expect, it } from 'vitest'

import { pose } from '@/stage/pose'
import {
  buildStoryStops,
  pinnedPanelOpacity,
  poseAtScroll,
  smoothstep,
  type ChapterMeasure,
} from '@/stage/story-timeline'

const VIEWPORT = 1000

const left = pose({ x: -0.2 })
const leftTurned = pose({ x: -0.2, spin: 2 })
const right = pose({ x: 0.2 })

function pinned(top: number, height: number): ChapterMeasure {
  return { id: 'pinned', mode: 'pin', top, height, poses: { enter: left, exit: leftTurned } }
}

function flowing(top: number, height: number): ChapterMeasure {
  return { id: 'flowing', mode: 'flow', top, height, poses: { enter: right } }
}

describe('buildStoryStops', () => {
  it('gives a pinned chapter one stop where it sticks and one where it releases', () => {
    const stops = buildStoryStops([pinned(0, 1600)], VIEWPORT, 600)

    expect(stops).toEqual([
      { at: 0, pose: left, withinChapter: false },
      { at: 600, pose: leftTurned, withinChapter: true },
    ])
  })

  it('gives a flow chapter a single stop where it is centred in the viewport', () => {
    // The chapter's centre is at 2400; it is mid-screen when the page is scrolled to 1900.
    const stops = buildStoryStops([flowing(2000, 800)], VIEWPORT, 5000)

    expect(stops.map((stop) => stop.at)).toEqual([0, 1900, 5000])
  })

  it('settles a flow chapter taller than the viewport when its top reaches the top of the screen', () => {
    // Centred, the first stop would be at 2500; the chapter already fills the screen at 2000.
    const stops = buildStoryStops([flowing(2000, 2000)], VIEWPORT, 5000)

    expect(stops[1]).toMatchObject({ at: 2000, pose: right })
  })

  it('holds a tall flow chapter’s pose until its bottom reaches the bottom of the screen', () => {
    // The chapter ends at 4000, which is at the bottom of the screen when scrolled to 3000.
    const stops = buildStoryStops([flowing(2000, 2000), pinned(4000, 1600)], VIEWPORT, 5000)

    expect(poseAtScroll(stops, 2000)).toEqual(right)
    expect(poseAtScroll(stops, 3000)).toEqual(right)
    // Only then does the stage start turning into the next chapter's pose.
    expect(poseAtScroll(stops, 3500)).not.toEqual(right)
  })

  it('holds a flow chapter at the end of the page when it can never reach mid-screen', () => {
    const stops = buildStoryStops([pinned(0, 1600), flowing(1600, 800)], VIEWPORT, 1400)

    expect(stops.at(-1)).toEqual({ at: 1400, pose: right, withinChapter: false })
  })

  it('holds one pose through a pinned chapter that names no exit pose', () => {
    const chapter: ChapterMeasure = { id: 'still', mode: 'pin', top: 0, height: 1600, poses: { enter: left } }

    expect(buildStoryStops([chapter], VIEWPORT, 600).map((stop) => stop.pose)).toEqual([left, left])
  })

  it('covers the whole page: starts at 0 and ends at the last scroll position', () => {
    const stops = buildStoryStops([flowing(500, 1000)], VIEWPORT, 3000)

    expect(stops[0]).toMatchObject({ at: 0, pose: right })
    expect(stops.at(-1)).toMatchObject({ at: 3000, pose: right })
  })

  it('never lets a stop fall before the previous one', () => {
    // A pinned chapter shorter than the viewport would otherwise release before it sticks.
    const stops = buildStoryStops([pinned(400, 600)], VIEWPORT, 2000)
    const positions = stops.map((stop) => stop.at)

    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  it('returns no stops for a page with no chapters', () => {
    expect(buildStoryStops([], VIEWPORT, 500)).toEqual([])
  })
})

describe('poseAtScroll', () => {
  const stops = buildStoryStops([pinned(0, 1600), flowing(1600, 1000)], VIEWPORT, 1600)

  it('blends halfway between two stops at the midpoint', () => {
    expect(poseAtScroll(stops, 300)?.spin).toBeCloseTo(1)
  })

  it('holds the first pose above the first stop and the last pose below the last stop', () => {
    expect(poseAtScroll(stops, -50)).toEqual(left)
    expect(poseAtScroll(stops, 99_999)).toEqual(right)
  })

  it('has no pose when there are no stops', () => {
    expect(poseAtScroll([], 100)).toBeUndefined()
  })
})

describe('pinnedPanelOpacity', () => {
  const chapter = { top: 2000, height: 1600 }

  it('keeps the first chapter visible when the page opens, where a later chapter would still be fading in', () => {
    const partlyArrived = { top: 300, height: 1600 }

    expect(pinnedPanelOpacity(partlyArrived, 0, VIEWPORT, true)).toBe(1)
    expect(pinnedPanelOpacity(partlyArrived, 0, VIEWPORT, false)).toBeCloseTo(0.5)
  })

  it('hides a later chapter until it is well into the viewport', () => {
    // The chapter's top edge has just entered at the bottom of the screen.
    expect(pinnedPanelOpacity(chapter, 1100, VIEWPORT, false)).toBe(0)
  })

  it('shows a chapter fully while it is pinned', () => {
    expect(pinnedPanelOpacity(chapter, 2300, VIEWPORT, false)).toBe(1)
  })

  it('hides a chapter once it has scrolled halfway out', () => {
    // Pin releases at 2600; half a viewport later the panel must be gone.
    expect(pinnedPanelOpacity(chapter, 3150, VIEWPORT, false)).toBe(0)
  })

  it('never shows two neighbouring chapters at full strength together', () => {
    const next = { top: chapter.top + chapter.height, height: 1600 }

    for (let scrollY = 2600; scrollY <= 3600; scrollY += 50) {
      const leaving = pinnedPanelOpacity(chapter, scrollY, VIEWPORT, false)
      const arriving = pinnedPanelOpacity(next, scrollY, VIEWPORT, false)
      expect(Math.min(leaving, arriving), `at scroll ${scrollY}`).toBeLessThan(0.5)
    }
  })
})

describe('smoothstep', () => {
  it('is 0 at or below the start edge and 1 at or above the end edge', () => {
    expect(smoothstep(10, 20, 10)).toBe(0)
    expect(smoothstep(10, 20, 5)).toBe(0)
    expect(smoothstep(10, 20, 20)).toBe(1)
    expect(smoothstep(10, 20, 25)).toBe(1)
  })

  it('eases in and out rather than rising in a straight line', () => {
    expect(smoothstep(10, 20, 15)).toBeCloseTo(0.5)
    // A quarter of the way along, a straight line would give 0.25.
    expect(smoothstep(10, 20, 12.5)).toBeCloseTo(0.15625)
  })

  it('becomes a hard step when the edges coincide', () => {
    expect(smoothstep(10, 10, 9)).toBe(0)
    expect(smoothstep(10, 10, 10)).toBe(1)
  })
})
