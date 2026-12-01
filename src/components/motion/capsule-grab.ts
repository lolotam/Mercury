import { isOverCapsule, wrapAngle } from '@/stage/capsule-hit'
import { stage } from '@/stage/stage-store'

/** How far the capsule turns for each pixel the pointer travels. */
const RADIANS_PER_PIXEL = 0.01
/** Fastest spin a flick can leave the capsule with, in radians per second. */
const MAX_RELEASE_SPEED = 12
/** A pointer that has been still this long before letting go gives no throw. */
const STILL_BEFORE_RELEASE_MS = 80

/** Things the pointer must keep operating normally even where the capsule shows behind them. */
const INTERACTIVE = 'a, button, input, textarea, select, label, video, summary'

const HOVER_CLASS = 'capsule-hover'
const GRABBING_CLASS = 'capsule-grabbing'

const clampSpeed = (speed: number) => Math.min(Math.max(speed, -MAX_RELEASE_SPEED), MAX_RELEASE_SPEED)

/**
 * Lets the visitor take hold of the 3D capsule and turn it.
 *
 * With a mouse or pen the pointer becomes a hand over the capsule; dragging
 * sideways spins the capsule around its long axis and dragging up or down
 * tumbles it end over end. A finger only spins it, sideways, so that swiping
 * up and down still scrolls the page. On letting go the capsule glides on and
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

  const onPointerMove = (event: PointerEvent) => {
    if (heldBy === null) {
      if (event.pointerType !== 'touch') root.classList.toggle(HOVER_CLASS, canGrab(event))
      return
    }
    if (event.pointerId !== heldBy) return

    const now = performance.now()
    const seconds = Math.max((now - lastMoveAt) / 1000, 0.001)
    const spin = (event.clientX - lastX) * RADIANS_PER_PIXEL
    const tilt = sidewaysOnly ? 0 : (event.clientY - lastY) * RADIANS_PER_PIXEL

    grab.spin += spin
    grab.tilt += tilt
    grab.spinSpeed = clampSpeed(spin / seconds)
    grab.tiltSpeed = clampSpeed(tilt / seconds)

    lastX = event.clientX
    lastY = event.clientY
    lastMoveAt = now
  }

  const onPointerDown = (event: PointerEvent) => {
    if (heldBy !== null || !event.isPrimary || event.button !== 0 || !canGrab(event)) return

    heldBy = event.pointerId
    sidewaysOnly = event.pointerType === 'touch'
    lastX = event.clientX
    lastY = event.clientY
    lastMoveAt = performance.now()

    grab.dragging = true
    grab.spinSpeed = 0
    grab.tiltSpeed = 0
    root.classList.add(GRABBING_CLASS)

    // Stops the drag from selecting the text behind the capsule. A finger is left
    // alone: the browser must stay free to turn an up-or-down swipe into a scroll.
    if (event.pointerType !== 'touch') event.preventDefault()
  }

  const onRelease = (event: PointerEvent) => {
    if (event.pointerId !== heldBy) return
    heldBy = null
    grab.dragging = false
    root.classList.remove(GRABBING_CLASS)

    if (performance.now() - lastMoveAt > STILL_BEFORE_RELEASE_MS) {
      grab.spinSpeed = 0
      grab.tiltSpeed = 0
    }
    // Several full turns look the same as none; forget them so the way home is short.
    grab.spin = wrapAngle(grab.spin)
    grab.tilt = wrapAngle(grab.tilt)
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointerup', onRelease)
  window.addEventListener('pointercancel', onRelease)

  return () => {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', onRelease)
    window.removeEventListener('pointercancel', onRelease)
    root.classList.remove(HOVER_CLASS, GRABBING_CLASS)
    grab.dragging = false
    grab.spin = 0
    grab.tilt = 0
    grab.spinSpeed = 0
    grab.tiltSpeed = 0
  }
}
