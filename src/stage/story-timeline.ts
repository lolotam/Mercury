import { mixPose, type StagePose } from './pose'

/**
 * How a chapter occupies the scroll:
 * - `pin`: a tall section whose panel sticks to the viewport while its scene plays.
 * - `flow`: an ordinary section that scrolls past.
 */
export type ChapterMode = 'pin' | 'flow'

export interface ChapterPoses {
  /** Pose when the chapter arrives. */
  enter: StagePose
  /** Pose when a pinned chapter is about to leave. Defaults to `enter`. */
  exit?: StagePose
}

export interface ChapterMeasure {
  id: string
  mode: ChapterMode
  /** Distance from the top of the document, in pixels. */
  top: number
  height: number
  poses: ChapterPoses
}

/** The stage must show `pose` when the page is scrolled to `at` pixels. */
export interface StoryStop {
  at: number
  pose: StagePose
  /** True when the stretch leading to this stop plays inside a pinned chapter. */
  withinChapter: boolean
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Turns measured chapters into scroll stops, in scroll order.
 *
 * A pinned chapter gives two stops: where its panel sticks, and where it
 * releases. A flow chapter that fits the viewport gives one stop, where it is centred.
 * A flow chapter taller than the viewport gives two, like a pinned one: where its top
 * reaches the top of the viewport, and where its bottom reaches the bottom. The stage
 * holds the chapter's pose between them, so it has settled before the content fills the
 * screen and does not start turning into the next chapter (dark, for one) while this
 * one is still being read.
 * The first stop is always at 0 and the last at `maxScroll`, so every scroll
 * position has a pose.
 */
export function buildStoryStops(
  chapters: ChapterMeasure[],
  viewportHeight: number,
  maxScroll: number,
): StoryStop[] {
  const stops: StoryStop[] = []

  const push = (at: number, pose: StagePose, withinChapter: boolean) => {
    const previous = stops.at(-1)
    const position = clamp(at, previous?.at ?? 0, Math.max(maxScroll, 0))
    stops.push({ at: position, pose, withinChapter })
  }

  for (const chapter of chapters) {
    if (chapter.mode === 'pin') {
      push(chapter.top, chapter.poses.enter, false)
      push(
        chapter.top + chapter.height - viewportHeight,
        chapter.poses.exit ?? chapter.poses.enter,
        true,
      )
    } else {
      const centred = chapter.top + chapter.height / 2 - viewportHeight / 2
      const settles = Math.min(centred, chapter.top)
      push(settles, chapter.poses.enter, false)

      const leaves = chapter.top + chapter.height - viewportHeight
      if (leaves > settles) push(leaves, chapter.poses.enter, true)
    }
  }

  const first = stops[0]
  const last = stops.at(-1)
  if (!first || !last) return []

  if (first.at > 0) stops.unshift({ at: 0, pose: first.pose, withinChapter: false })
  if (last.at < maxScroll) stops.push({ at: maxScroll, pose: last.pose, withinChapter: false })

  return stops
}

/** The pose for a scroll position, blended linearly between its two neighbouring stops. */
export function poseAtScroll(stops: StoryStop[], scrollY: number): StagePose | undefined {
  const first = stops[0]
  const last = stops.at(-1)
  if (!first || !last) return undefined
  if (scrollY <= first.at) return first.pose
  if (scrollY >= last.at) return last.pose

  const nextIndex = stops.findIndex((stop) => stop.at > scrollY)
  const next = stops[nextIndex]
  const previous = stops[nextIndex - 1]
  if (!next || !previous) return last.pose

  const span = next.at - previous.at
  return span <= 0 ? next.pose : mixPose(previous.pose, next.pose, (scrollY - previous.at) / span)
}

/**
 * Opacity of a pinned chapter's panel for a scroll position: it fades in as
 * the chapter arrives, holds while pinned and fades out as it leaves, so two
 * chapters never show their text at full strength at the same time.
 */
export function pinnedPanelOpacity(
  chapter: Pick<ChapterMeasure, 'top' | 'height'>,
  scrollY: number,
  viewportHeight: number,
  isFirst: boolean,
): number {
  // Distance travelled since the chapter's top edge entered at the bottom of the viewport.
  const travelled = scrollY + viewportHeight - chapter.top

  const fadeIn = isFirst
    ? 1
    : smoothstep(0.45 * viewportHeight, 0.95 * viewportHeight, travelled)
  const fadeOut =
    1 -
    smoothstep(
      chapter.height + 0.05 * viewportHeight,
      chapter.height + 0.5 * viewportHeight,
      travelled,
    )

  return Math.min(fadeIn, fadeOut)
}

export function smoothstep(edgeStart: number, edgeEnd: number, value: number): number {
  if (edgeEnd <= edgeStart) return value >= edgeEnd ? 1 : 0
  const amount = clamp((value - edgeStart) / (edgeEnd - edgeStart), 0, 1)
  return amount * amount * (3 - 2 * amount)
}
