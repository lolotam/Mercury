import { isOverCapsule, wrapAngle } from '@/stage/capsule-hit'
import { stage } from '@/stage/stage-store'

/** How far the capsule turns for each pixel the pointer travels. */
const RADIANS_PER_PIXEL = 0.01
/** Fastest spin a flick can leave the capsule with, in radians per second. */
const MAX_RELEASE_SPEED = 12
/** A pointer that has been still this long before letting go gives no throw. */
const STILL_BEFORE_RELEASE_MS = 80
/** Share of each new movement in the throw speed; the rest is carried over, so one odd event cannot decide it. */
const SPEED_BLEND = 0.6

/**
 * Things the pointer must keep operating normally even where the capsule shows behind
 * them. The header is here because it is opaque: the capsule under it cannot be seen.
 */
const INTERACTIVE = 'a, button, input, textarea, select, label, video, summary, header'

const HOVER_CLASS = 'capsule-hover'
const GRABBING_CLASS = 'capsule-grabbing'

const clampSpeed = (speed: number) => Math.min(Math.max(speed, -MAX_RELEASE_SPEED), MAX_RELEASE_SPEED)

/**
 * Lets the visitor take hold of the 3D capsule and turn it.
 *
 * With a mouse the pointer becomes a hand over the capsule; dragging sideways
 * spins the capsule around its long axis and dragging up or down tumbles it
 * end over end. A finger or a pen only spins it, sideways, so that swiping up
 * and down still scrolls the page. On letting go the capsule glides on and
 * then swings back to its place (that part is in Capsule.tsx).
 *
 * The capsule is drawn on a canvas behind the page, so nothing here listens
 * on the capsule itself: the scene reports where the capsule is on screen and
 * this compares the pointer against that.
 */
export function enableCapsuleGrab(): () => void {
  const root = document.documentElement
  const grab = stage.grab
  let heldBy: number | null = null
  let sidewaysOnly = false
  let lastX = 0
  let lastY = 0
  let lastMoveAt = 0

  const canGrab = (event: PointerEvent) =>
    !(event.target instanceof Element && event.target.closest(INTERACTIVE)) &&
    isOverCapsule(event.clientX, event.clientY, stage.capsuleOnScreen)

  /**
   * Lets go of the capsule. `at` is when that happened, on the clock pointer events are
   * stamped with: how long the pointer had been still decides whether the capsule is thrown,
   * and a late-running frame must not count as stillness. Safe to call when nothing is held.
   */
  const release = (at: number) => {
    if (heldBy === null) return
    heldBy = null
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
    if (heldBy === null) {
      if (event.pointerType !== 'touch') root.classList.toggle(HOVER_CLASS, canGrab(event))
      return
    }
    if (event.pointerId !== heldBy) return

    // The button came up where this page could not hear it (another window, a context
    // menu), or the capsule has changed under the hand (the page scrolled on): let go,
    // rather than keep turning a capsule nobody is holding.
    const buttonIsUp = event.pointerType !== 'touch' && (event.buttons & 1) === 0
    if (buttonIsUp || !stage.capsuleOnScreen.grabbable) {
      release(event.timeStamp)
      return
    }

    const seconds = Math.max((event.timeStamp - lastMoveAt) / 1000, 0.001)
    const spin = (event.clientX - lastX) * RADIANS_PER_PIXEL
    const tilt = sidewaysOnly ? 0 : (event.clientY - lastY) * RADIANS_PER_PIXEL

    grab.spin += spin
    grab.tilt += tilt
    grab.spinSpeed = clampSpeed(SPEED_BLEND * (spin / seconds) + (1 - SPEED_BLEND) * grab.spinSpeed)
    grab.tiltSpeed = clampSpeed(SPEED_BLEND * (tilt / seconds) + (1 - SPEED_BLEND) * grab.tiltSpeed)

    lastX = event.clientX
    lastY = event.clientY
    lastMoveAt = event.timeStamp
  }

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) return
    // A new press while the capsule still counts as held means the last release never arrived.
    release(event.timeStamp)
    if (event.button !== 0 || !canGrab(event)) return

    heldBy = event.pointerId
    // Up-and-down movement of a finger or pen belongs to the browser, which scrolls with it.
    sidewaysOnly = event.pointerType !== 'mouse'
    lastX = event.clientX
    lastY = event.clientY
    lastMoveAt = event.timeStamp

    grab.dragging = true
    grab.spinSpeed = 0
    grab.tiltSpeed = 0
    root.classList.add(GRABBING_CLASS)

    // Stops the drag from selecting the text behind the capsule. A finger is left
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
    heldBy = null
    root.classList.remove(HOVER_CLASS, GRABBING_CLASS)
    grab.dragging = false
    grab.spin = 0
    grab.tilt = 0
    grab.spinSpeed = 0
    grab.tiltSpeed = 0
  }
}
