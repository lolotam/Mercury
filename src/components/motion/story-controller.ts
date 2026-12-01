import gsap from 'gsap'
import type Lenis from 'lenis'
import Snap from 'lenis/snap'

import { orbFlight } from '@/stage/orb-flight'
import type { LayoutRange } from '@/stage/quality'
import { stage } from '@/stage/stage-store'
import { globePlacement, stories, type ChapterPlan, type StoryId } from '@/stage/stories'
import {
  buildStoryStops,
  pinnedPanelOpacity,
  poseAtScroll,
  smoothstep,
  type ChapterMode,
} from '@/stage/story-timeline'

import { burstAt, countUpWithin, revealWithin } from './effects'

const REBUILD_DEBOUNCE_MS = 200
/** A chapter's text reveals once its panel is this visible. */
const REVEAL_AT_OPACITY = 0.55
/** A partner card appears over the last stretch of its orb's flight. */
const CARD_APPEARS_FROM = 0.86
/** Set on a pinned chapter whose content does not fit one screen, so it scrolls normally instead. */
const OVERFLOWING_CLASS = 'chapter--overflowing'

interface TrackedChapter {
  plan: ChapterPlan
  /** The plan's mode, or `flow` when a pinned chapter's content is too tall to pin. */
  mode: ChapterMode
  section: HTMLElement
  panel: HTMLElement | null
  top: number
  height: number
}

/**
 * Whether a pinned panel's content is taller than the room the panel gives it.
 * Measured on the content itself: a bottom-aligned panel overflows past its top
 * edge, which `scrollHeight` does not report.
 */
function contentOverflows(panel: HTMLElement): boolean {
  const content = panel.firstElementChild
  if (!content) return false
  const style = getComputedStyle(panel)
  const room = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
  return content.getBoundingClientRect().height > room + 1
}

export interface StoryControllerOptions {
  story: StoryId
  layout: LayoutRange
  lenis: Lenis | null
  /** Ids of chapters already revealed. Owned by the caller so it survives a rebuild of the controller. */
  revealed: Set<string>
  onActiveChapter: (id: string) => void
}

/**
 * Connects a page's chapters to the 3D stage: measures the chapters, builds
 * the scroll timeline that moves the stage from pose to pose, and keeps the
 * page's own scroll effects in step with it. Returns a function that undoes all of it.
 */
export function createStoryController({
  story,
  layout,
  lenis,
  revealed,
  onActiveChapter,
}: StoryControllerOptions): () => void {
  const root = document.documentElement
  const plans = stories[story]
  let chapters: TrackedChapter[] = []
  let cards: HTMLElement[] = []
  let cardsFollowOrbs = false
  let timeline: gsap.core.Timeline | undefined
  let snap: Snap | undefined
  let rebuildTimer: number | undefined
  let lastActive = ''
  let lastWidth = window.innerWidth
  let disposed = false

  stage.globe = globePlacement[layout]

  const scrollTo = (position: number) => {
    if (lenis) lenis.scrollTo(position)
    else window.scrollTo({ top: position })
  }

  const measureChapters = () => {
    chapters = plans.flatMap((plan) => {
      const section = document.querySelector<HTMLElement>(`[data-chapter="${plan.id}"]`)
      if (!section) {
        if (process.env.NODE_ENV !== 'production') {
          console.warn(`Story "${story}": no <Chapter id="${plan.id}"> on this page.`)
        }
        return []
      }
      const panel = section.querySelector<HTMLElement>('[data-chapter-panel]')

      // A pinned panel is one screen tall. Content that does not fit (a phone held
      // sideways, large text zoom) would be cut off, so that chapter scrolls normally.
      section.classList.remove(OVERFLOWING_CLASS)
      const overflows = plan.mode === 'pin' && panel !== null && contentOverflows(panel)
      section.classList.toggle(OVERFLOWING_CLASS, overflows)

      const box = section.getBoundingClientRect()
      return [
        {
          plan,
          mode: overflows ? 'flow' : plan.mode,
          section,
          panel,
          top: box.top + window.scrollY,
          height: box.height,
        },
      ]
    })
  }

  /** Hands the partner cards back to the stylesheet. */
  const releaseCards = () => {
    cards.forEach((card) => {
      card.style.opacity = ''
      card.style.transform = ''
      card.style.pointerEvents = ''
      delete card.dataset.burst
    })
  }

  // Each orb lands on the centre of its partner card, measured as the card sits when its panel is pinned.
  const measureOrbTargets = () => {
    cards = [...document.querySelectorAll<HTMLElement>('[data-partner-card]')]
    const panel = cards[0]?.closest<HTMLElement>('[data-chapter-panel]')
    const canvas = document.querySelector<HTMLElement>('[data-stage]')
    // In a chapter that scrolls normally there is no orb scene, so its cards are simply shown.
    cardsFollowOrbs = chapters.some((chapter) => chapter.panel === panel && chapter.mode === 'pin')
    if (!panel || !cardsFollowOrbs) {
      stage.orbTargets = []
      releaseCards()
      return
    }
    const panelBox = panel.getBoundingClientRect()
    const width = canvas?.clientWidth || window.innerWidth
    const height = canvas?.clientHeight || window.innerHeight
    stage.orbTargets = cards.map((card) => {
      const box = card.getBoundingClientRect()
      return {
        x: (box.left + box.width / 2 - panelBox.left) / width - 0.5,
        y: 0.5 - (box.top + box.height / 2 - panelBox.top) / height,
      }
    })
  }

  const clearTimeline = () => {
    timeline?.scrollTrigger?.kill()
    timeline?.kill()
    timeline = undefined
    snap?.destroy()
    snap = undefined
  }

  const build = () => {
    if (disposed) return

    measureChapters()
    measureOrbTargets()
    clearTimeline()

    flowObserver.disconnect()
    chapters
      .filter((chapter) => chapter.mode === 'flow' && !revealed.has(chapter.plan.id))
      .forEach((chapter) => flowObserver.observe(chapter.section))

    const viewportHeight = window.innerHeight
    const maxScroll = Math.max(root.scrollHeight - viewportHeight, 0)
    const stops = buildStoryStops(
      chapters.map(({ plan, mode, top, height }) => ({
        id: plan.id,
        mode,
        top,
        height,
        poses: plan.poses[layout],
      })),
      viewportHeight,
      maxScroll,
    )
    const firstStop = stops[0]
    const lastStop = stops.at(-1)
    if (!firstStop || !lastStop) return

    // A scrubbed timeline renders nothing until the first scroll, so place the stage now.
    Object.assign(stage.target, poseAtScroll(stops, window.scrollY) ?? firstStop.pose)

    // One scrubbed timeline whose time axis is the scroll position in pixels.
    const scrubbed = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { start: 0, end: Math.max(lastStop.at, 1), scrub: true },
    })
    stops.slice(1).forEach((stop, index) => {
      const previous = stops[index]
      if (!previous || stop.at <= previous.at) return
      scrubbed.fromTo(
        stage.target,
        { ...previous.pose },
        {
          ...stop.pose,
          duration: stop.at - previous.at,
          ease: stop.withinChapter ? 'none' : 'sine.inOut',
          immediateRender: false,
        },
        previous.at,
      )
    })
    timeline = scrubbed

    // Settle gently on a chapter's start when scrolling stops nearby (pointer devices only).
    if (lenis && window.matchMedia('(pointer: fine)').matches) {
      const snapper = new Snap(lenis, { type: 'proximity', distanceThreshold: '20%', debounce: 350, duration: 0.9 })
      chapters.filter((chapter) => chapter.mode === 'pin').forEach((chapter) => snapper.add(chapter.top))
      snap = snapper
    }
  }

  const revealChapter = (chapter: TrackedChapter) => {
    revealed.add(chapter.plan.id)
    void revealWithin(chapter.section)
    void countUpWithin(chapter.section)
  }

  const syncPartnerCards = () => {
    if (!cardsFollowOrbs) return
    cards.forEach((card, index) => {
      const arrived = smoothstep(CARD_APPEARS_FROM, 1, orbFlight(stage.target.orbs, index, cards.length))
      card.style.opacity = arrived.toFixed(3)
      card.style.transform = `scale(${(0.86 + 0.14 * arrived).toFixed(3)})`
      // Never 'auto': that would let a card take clicks while its whole panel is faded out.
      card.style.pointerEvents = arrived > 0.5 ? '' : 'none'

      if (arrived >= 1 && card.dataset.burst !== 'done') {
        card.dataset.burst = 'done'
        void burstAt(card)
      } else if (arrived < 0.2) {
        delete card.dataset.burst
      }
    })
  }

  // Runs every frame: keeps the page's own effects in step with the stage.
  const sync = () => {
    const scrollY = window.scrollY
    const viewportHeight = window.innerHeight
    let active = chapters[0]?.plan.id ?? ''

    root.style.setProperty('--stage-dark', stage.target.dark.toFixed(3))

    chapters.forEach((chapter, index) => {
      if (chapter.panel) {
        if (chapter.mode === 'pin') {
          // Faded panels stay in the page for keyboard and screen-reader users; they only stop taking clicks.
          const opacity = pinnedPanelOpacity(chapter, scrollY, viewportHeight, index === 0)
          chapter.panel.style.opacity = opacity.toFixed(3)
          chapter.panel.style.pointerEvents = opacity < 0.5 ? 'none' : ''
          if (!revealed.has(chapter.plan.id) && opacity > REVEAL_AT_OPACITY) revealChapter(chapter)
        } else {
          chapter.panel.style.opacity = ''
          chapter.panel.style.pointerEvents = ''
        }
      }
      if (scrollY + viewportHeight * 0.5 >= chapter.top) active = chapter.plan.id
    })

    syncPartnerCards()

    if (active !== lastActive) {
      lastActive = active
      onActiveChapter(active)
    }
  }

  // Flow chapters reveal as soon as their top edge is well inside the viewport, however tall they are.
  const flowObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const chapter = chapters.find((candidate) => candidate.section === entry.target)
        if (chapter && !revealed.has(chapter.plan.id)) revealChapter(chapter)
        flowObserver.unobserve(entry.target)
      })
    },
    { threshold: 0, rootMargin: '0px 0px -15% 0px' },
  )

  // Tabbing into a chapter that is faded out brings that chapter on screen.
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target instanceof HTMLElement ? event.target : null
    const chapter = chapters.find((candidate) => target && candidate.section.contains(target))
    if (!chapter || chapter.mode !== 'pin' || !target) return

    // An empty inline opacity means the element has not been faded at all.
    const isCard = target.matches('[data-partner-card]')
    const faded = isCard ? target : chapter.panel
    if (Number(faded?.style.opacity || 1) > 0.9) return

    // Partner cards only appear at the end of their chapter's scene.
    const sceneEnd = chapter.top + Math.max(chapter.height - window.innerHeight, 0)
    scrollTo(isCard ? sceneEnd : chapter.top)
  }

  const scheduleRebuild = () => {
    if (disposed) return
    window.clearTimeout(rebuildTimer)
    rebuildTimer = window.setTimeout(build, REBUILD_DEBOUNCE_MS)
  }

  const onResize = () => {
    // Touch browsers fire resize as their address bar slides; only a width change moves the layout.
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    if (isTouch && window.innerWidth === lastWidth) return
    lastWidth = window.innerWidth
    scheduleRebuild()
  }

  build()
  gsap.ticker.add(sync)
  window.addEventListener('resize', onResize)
  window.addEventListener('load', scheduleRebuild)
  document.addEventListener('focusin', onFocusIn)
  // Web fonts change text height, which moves every chapter below.
  void document.fonts.ready.then(scheduleRebuild)

  return () => {
    disposed = true
    window.clearTimeout(rebuildTimer)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('load', scheduleRebuild)
    document.removeEventListener('focusin', onFocusIn)
    gsap.ticker.remove(sync)
    flowObserver.disconnect()
    clearTimeline()
    // Leave the page as the stylesheet draws it. If motion is switched off for good (the 3D
    // stage failed), nothing will run again to bring a faded panel or card back.
    chapters.forEach((chapter) => {
      chapter.section.classList.remove(OVERFLOWING_CLASS)
      if (chapter.panel) {
        chapter.panel.style.opacity = ''
        chapter.panel.style.pointerEvents = ''
      }
    })
    releaseCards()
    stage.orbTargets = []
    root.style.removeProperty('--stage-dark')
  }
}
