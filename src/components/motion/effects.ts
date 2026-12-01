import { BRAND } from '@/stage/brand'

/**
 * One-shot page effects. Each library is loaded on first use so none of them
 * delays the first paint: Anime.js for reveals, counters and line drawing,
 * mo.js for bursts.
 */

const REVEAL_SELECTOR = '[data-reveal]'
const COUNTER_SELECTOR = '[data-count-to]'
const DRAW_SELECTOR = '[data-draw]'
const UNVEIL_SELECTOR = '[data-unveil]'

/** Marks every `data-unveil` element inside `root` as unveiled; the stylesheet animates the rest. */
export function unveilWithin(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>(UNVEIL_SELECTOR).forEach((element) => {
    element.dataset.unveiled = ''
  })
}

/** Fades and lifts every `data-reveal` element inside `root` into place, one after another. */
export async function revealWithin(root: HTMLElement): Promise<void> {
  const targets = root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)
  if (targets.length === 0) return

  try {
    const { animate, stagger } = await import('animejs')
    animate(targets, {
      opacity: [0, 1],
      y: [28, 0],
      duration: 900,
      delay: stagger(70),
      ease: 'outExpo',
    })
  } catch (error) {
    // Without the animation the content must still be readable.
    targets.forEach((target) => {
      target.style.opacity = '1'
      target.style.transform = 'none'
    })
    console.error('Reveal animation failed to load.', error)
  }
}

/** Counts every `data-count-to` element inside `root` up from zero to its number. */
export async function countUpWithin(root: HTMLElement): Promise<void> {
  const counters = root.querySelectorAll<HTMLElement>(COUNTER_SELECTOR)
  if (counters.length === 0) return

  try {
    const { animate } = await import('animejs')
    counters.forEach((counter) => {
      const target = Number(counter.dataset.countTo)
      if (!Number.isFinite(target)) return

      const progress = { value: 0 }
      animate(progress, {
        value: target,
        duration: 1600,
        ease: 'outExpo',
        onUpdate: () => {
          counter.textContent = String(Math.round(progress.value))
        },
      })
    })
  } catch (error) {
    // The server already rendered the final numbers, so there is nothing to restore.
    console.error('Counter animation failed to load.', error)
  }
}

/** Draws every `data-draw` SVG path inside `root` as if by pen. */
export async function drawWithin(root: Element): Promise<void> {
  const paths = root.querySelectorAll<SVGGeometryElement>(DRAW_SELECTOR)
  if (paths.length === 0) return

  try {
    const { animate, stagger, svg } = await import('animejs')
    animate(svg.createDrawable([...paths]), {
      draw: ['0 0', '0 1'],
      duration: 1500,
      delay: stagger(140),
      ease: 'inOutQuad',
    })
  } catch (error) {
    console.error('Line-drawing animation failed to load.', error)
  }
}

/** A small burst of brand-coloured dots centred on `element`. */
export async function burstAt(element: HTMLElement): Promise<void> {
  try {
    const { default: mojs } = await import('@mojs/core')
    const box = element.getBoundingClientRect()

    const burst = new mojs.Burst({
      parent: document.body,
      left: box.left + box.width / 2 + window.scrollX,
      top: box.top + box.height / 2 + window.scrollY,
      radius: { 8: Math.max(box.width, box.height) * 0.7 },
      count: 9,
      children: {
        shape: 'circle',
        radius: { 5: 0 },
        fill: [BRAND.ember, BRAND.crimson, BRAND.steel],
        duration: 720,
        easing: 'quad.out',
      },
      onComplete: () => burst.el.remove(),
    })

    burst.el.style.zIndex = '30'
    burst.el.style.pointerEvents = 'none'
    burst.play()
  } catch (error) {
    // Purely decorative: the card it celebrates is already visible.
    console.error('Burst animation failed.', error)
  }
}
