import { isOverCapsule, wrapAngle } from '@/stage/capsule-hit'
import { isOverGlobe } from '@/stage/globe-hit'
import { restingGrab, type GrabState } from '@/stage/grab'
import { stage } from '@/stage/stage-store'

/** Fastest turn a flick can leave an object with, in radians per second. */
const MAX_RELEASE_SPEED = 12
/** A pointer that has been still this long before letting go gives no throw. */
const STILL_BEFORE_RELEASE_MS = 80
/** Share of each new movement in the throw speed; the rest is carried over, so one odd event cannot decide it. */
const SPEED_BLEND = 0.6

/** How far the capsule turns for each pixel the pointer travels. */
const CAPSULE_RADIANS_PER_PIXEL = 0.01
/** The globe may be tipped this far toward or away from the viewer, so its poles never swing past the front. */
const GLOBE_MAX_TILT = 1

/**
 * Things the pointer must keep operating normally even where an object shows behind
 * them. The header is here because it is opaque: what is under it cannot be seen.
 */
const INTERACTIVE = 'a, button, input, textarea, select, label, video, summary, header'

const HOVER_CLASS = 'stage-grab-hover'
const GRABBING_CLASS = 'stage-grabbing'

interface GrabTarget {
  state: GrabState
  /** Whether a point on screen lies on the object while it can be taken hold of. */
  isUnder: (x: number, y: number) => boolean
  /** False once the object has changed under the hand (the page scrolled on) and must be let go. */
  canStayHeld: () => boolean
  radiansPerPixel: () => number
  maxTilt: number
}

/** Front to back: the capsule is drawn in front of the globe, so it is found first. */
const TARGETS: GrabTarget[] = [
  {
    state: stage.capsuleGrab,
    isUnder: (x, y) => isOverCapsule(x, y, stage.capsuleOnScreen),
    canStayHeld: () => stage.capsuleOnScreen.grabbable,
    radiansPerPixel: () => CAPSULE_RADIANS_PER_PIXEL,
    maxTilt: Infinity,
  },
  {
    state: stage.globeGrab,
    isUnder: (x, y) => isOverGlobe(x, y, stage.globeOnScreen),
    canStayHeld: () => stage.globeOnScreen.grabbable,
    // One radius of travel turns the globe one radian, so the land under the hand keeps pace with it.
    radiansPerPixel: () => 1 / Math.max(stage.globeOnScreen.radius, 1),
    maxTilt: GLOBE_MAX_TILT,
  },
]

const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit)

/** Turns a held object by a pointer movement and folds the movement into its throw speed. */
function turnBy(target: GrabTarget, spin: number, tilt: number, seconds: number) {
  const grab = target.state
  const tilted = clamp(grab.tilt + tilt, target.maxTilt)
  const tiltMade = tilted - grab.tilt
  grab.spin += spin
  grab.tilt = tilted
  grab.spinSpeed = clamp(SPEED_BLEND * (spin / seconds) + (1 - SPEED_BLEND) * grab.spinSpeed, MAX_RELEASE_SPEED)
  grab.tiltSpeed = clamp(SPEED_BLEND * (tiltMade / seconds) + (1 - SPEED_BLEND) * grab.tiltSpeed, MAX_RELEASE_SPEED)
}

/**
 * Lets the visitor take hold of the 3D capsule or the globe and turn it.
 *
 * With a mouse the pointer becomes a hand over the object; dragging sideways spins it
 * and dragging up or down tips it. A finger or a pen only spins it, sideways, so that
 * swiping up and down still scrolls the page. On letting go the object glides on and
 * then swings back to its place (that part is in the scene, see grab.ts).
 *
 * The objects are drawn on a canvas behind the page, so nothing here listens on them:
 * the scene reports where each one is on screen and this compares the pointer against that.
 */
export function enableStageGrab(): () => void {
  const root = document.documentElement
  let held: GrabTarget | null = null
  let heldBy = -1
  let sidewaysOnly = false
  let lastX = 0
  let lastY = 0
  let lastMoveAt = 0

  const targetUnder = (event: PointerEvent): GrabTarget | null => {
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return null
    return TARGETS.find((target) => target.isUnder(event.clientX, event.clientY)) ?? null
  }

  /**
   * Lets go. `at` is when that happened, on the clock pointer events are stamped with: how long
   * the pointer had been still decides whether the object is thrown, and a late-running frame
   * must not count as stillness. Safe to call when nothing is held.
   */
  const release = (at: number) => {
    if (!held) return
    const grab = held.state
    held = null
    grab.dragging = false
    root.classList.remove(GRABBING_CLASS)

    if (at - lastMoveAt > STILL_BEFORE_RELEASE_MS) {
      grab.spinSpeed = 0
      grab.tiltSpeed = 0
    }
    // Several full turns look the same as none; forget them so the way home is short.
    grab.spin = wrapAngle(grab.spin)
    grab.tilt = wrapAngle(grab.tilt)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!held) {
      if (event.pointerType !== 'touch') root.classList.toggle(HOVER_CLASS, targetUnder(event) !== null)
      return
    }
    if (event.pointerId !== heldBy) return

    // The button came up where this page could not hear it (another window, a context
    // menu), or the object has changed under the hand: let go, rather than keep turning
    // something nobody is holding.
    const buttonIsUp = event.pointerType !== 'touch' && (event.buttons & 1) === 0
    if (buttonIsUp || !held.canStayHeld()) {
      release(event.timeStamp)
      return
    }

    const seconds = Math.max((event.timeStamp - lastMoveAt) / 1000, 0.001)
    const radiansPerPixel = held.radiansPerPixel()
    const tilt = sidewaysOnly ? 0 : (event.clientY - lastY) * radiansPerPixel
    turnBy(held, (event.clientX - lastX) * radiansPerPixel, tilt, seconds)

    lastX = event.clientX
    lastY = event.clientY
    lastMoveAt = event.timeStamp
  }

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) return
    // A new press while something still counts as held means the last release never arrived.
    release(event.timeStamp)
    const target = event.button === 0 ? targetUnder(event) : null
    if (!target) return

    held = target
    heldBy = event.pointerId
    // Up-and-down movement of a finger or pen belongs to the browser, which scrolls with it.
    sidewaysOnly = event.pointerType !== 'mouse'
    lastX = event.clientX
    lastY = event.clientY
    lastMoveAt = event.timeStamp

    target.state.dragging = true
    target.state.spinSpeed = 0
    target.state.tiltSpeed = 0
    root.classList.add(GRABBING_CLASS)

    // Stops the drag from selecting the text in front of the object. A finger is left
    // alone: the browser must stay free to turn an up-or-down swipe into a scroll.
    if (event.pointerType !== 'touch') event.preventDefault()
  }

  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId === heldBy) release(event.timeStamp)
  }

  // Leaving the window mid-hold can swallow the release for good.
  const onWindowBlur = () => release(performance.now())

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointerup', onPointerEnd)
  window.addEventListener('pointercancel', onPointerEnd)
  window.addEventListener('blur', onWindowBlur)

  return () => {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', onPointerEnd)
    window.removeEventListener('pointercancel', onPointerEnd)
    window.removeEventListener('blur', onWindowBlur)
    held = null
    root.classList.remove(HOVER_CLASS, GRABBING_CLASS)
    for (const target of TARGETS) Object.assign(target.state, restingGrab())
  }
}
