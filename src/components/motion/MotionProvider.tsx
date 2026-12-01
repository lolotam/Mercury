'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import {
  chooseQualityTier,
  layoutRangeFor,
  lowerTier,
  type LayoutRange,
  type QualityTier,
} from '@/stage/quality'
import { stage } from '@/stage/stage-store'

import { enableStageGrab } from './stage-grab'

gsap.registerPlugin(ScrollTrigger)
// Phone browsers resize the viewport as their address bar hides; that must not rebuild the story.
ScrollTrigger.config({ ignoreMobileResize: true })

interface MotionContextValue {
  /** Null until the device has been inspected in the browser. */
  tier: QualityTier | null
  layout: LayoutRange
  /** The smooth scroller, when motion is enabled. */
  lenis: Lenis | null
  /** Steps the 3D stage down one quality tier. */
  lowerQuality: () => void
  /** Turns motion off for the rest of the visit, after the 3D stage has failed. */
  disableMotion: () => void
}

const MotionContext = createContext<MotionContextValue>({
  tier: null,
  layout: 'desktop',
  lenis: null,
  lowerQuality: () => {},
  disableMotion: () => {},
})

export const useMotion = () => useContext(MotionContext)

function isWebglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/** The default text size of browsers, which the layout ranges in src/stage/quality.ts assume. */
const DEFAULT_TEXT_SIZE_PX = 16

/**
 * The window's width as the stylesheet's breakpoints measure it. They are written in rem, so
 * for a visitor whose browser uses a larger default text size every layout starts at a wider
 * window. The story must change layout at the same widths as the page, or the two disagree
 * (a menu button on show while the script believes the desktop navigation is).
 */
function getLayoutWidth(): number {
  const textSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || DEFAULT_TEXT_SIZE_PX
  return (window.innerWidth * DEFAULT_TEXT_SIZE_PX) / textSize
}

// The device does not change during a visit, so it is inspected once and remembered.
let detectedTier: QualityTier | undefined

function getDetectedTier(): QualityTier {
  if (detectedTier === undefined) {
    // The boot script's safety timer has already switched motion off (the app took too long
    // to start). Keep it off, so text the visitor is reading is not hidden again.
    if (document.documentElement.dataset.motion === 'off' && document.documentElement.hasAttribute('data-motion-timeout')) {
      detectedTier = 'static'
      return detectedTier
    }
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    detectedTier = chooseQualityTier({
      viewportWidth: getLayoutWidth(),
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
      cpuCores: navigator.hardwareConcurrency || undefined,
      memoryGb: deviceMemory,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      webglAvailable: isWebglAvailable(),
    })
  }
  return detectedTier
}

const subscribeToNothing = () => () => {}

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

const getLayout = () => layoutRangeFor(getLayoutWidth())
const getServerLayout = (): LayoutRange => 'desktop'
const getServerTier = () => null

function applyQualityDrops(tier: QualityTier | null, drops: number): QualityTier | null {
  if (tier === null || tier === 'static') return tier
  let lowered = tier
  for (let step = 0; step < drops; step += 1) lowered = lowerTier(lowered)
  return lowered
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  // Both are read from the browser; on the server (and for the first paint) they are unknown.
  const detected = useSyncExternalStore(subscribeToNothing, getDetectedTier, getServerTier)
  const layout = useSyncExternalStore(subscribeToResize, getLayout, getServerLayout)
  const [qualityDrops, setQualityDrops] = useState(0)
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const [motionFailed, setMotionFailed] = useState(false)
  const pathname = usePathname()
  const previousPathname = useRef(pathname)
  const arrivedThroughHistory = useRef(false)

  const tier = motionFailed && detected !== null ? 'static' : applyQualityDrops(detected, qualityDrops)
  const motionEnabled = tier !== null && tier !== 'static'

  // Tell the boot script's safety timer that the app is running (see the layout).
  useEffect(() => {
    document.documentElement.setAttribute('data-app-ready', '')
  }, [])

  // Tell the stylesheet whether motion is on, once the device is known.
  useEffect(() => {
    if (tier === null) return
    document.documentElement.dataset.motion = tier === 'static' ? 'off' : 'on'
  }, [tier])

  // Smooth scrolling, driven by the same clock as the animations.
  useEffect(() => {
    if (!motionEnabled) return

    const scroller = new Lenis({ autoRaf: false, anchors: true })
    const onScroll = () => {
      stage.scrollVelocity = scroller.velocity
      ScrollTrigger.update()
    }
    const onTick = (time: number) => scroller.raf(time * 1000)

    scroller.on('scroll', onScroll)
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)
    // The scroller only exists in the browser, so it is published to the page after it is created.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(scroller)

    return () => {
      gsap.ticker.remove(onTick)
      scroller.destroy()
      stage.scrollVelocity = 0
      setLenis(null)
    }
  }, [motionEnabled])

  // The capsule leans toward the pointer on devices that have one.
  useEffect(() => {
    if (!motionEnabled || !window.matchMedia('(pointer: fine)').matches) return

    const onPointerMove = (event: PointerEvent) => {
      // While the capsule is held, its turn comes from the drag alone.
      if (stage.capsuleGrab.dragging) return
      stage.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
      stage.pointer.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [motionEnabled])

  // The capsule and the globe can be taken hold of and turned.
  useEffect(() => {
    if (!motionEnabled) return
    return enableStageGrab()
  }, [motionEnabled])

  // Back and Forward restore the earlier scroll position, so they must not be sent to the top.
  useEffect(() => {
    const onHistoryNavigation = () => {
      // Going back over a section link stays on the same page and is not an arrival.
      if (window.location.pathname !== previousPathname.current) arrivedThroughHistory.current = true
    }
    window.addEventListener('popstate', onHistoryNavigation)
    return () => window.removeEventListener('popstate', onHistoryNavigation)
  }, [])

  // Following a link to another page starts that page at the top, unless the link pointed at a section.
  // A reload, and the scroller being created, are not navigations and leave the position alone.
  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname

    const throughHistory = arrivedThroughHistory.current
    arrivedThroughHistory.current = false
    if (!lenis || throughHistory || window.location.hash) return

    lenis.scrollTo(0, { immediate: true, force: true })
  }, [lenis, pathname])

  const lowerQuality = useCallback(() => setQualityDrops((drops) => drops + 1), [])
  const disableMotion = useCallback(() => setMotionFailed(true), [])

  const value = useMemo(
    () => ({ tier, layout, lenis, lowerQuality, disableMotion }),
    [tier, layout, lenis, lowerQuality, disableMotion],
  )

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}
