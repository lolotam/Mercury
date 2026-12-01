'use client'

import { useRef, type PointerEvent } from 'react'

import { useDrawWhenSeen } from '@/components/motion/useDrawWhenSeen'
import { isLineIconKey } from '@/content/line-icons'
import type { IconCardContent } from '@/content/types'

import { LineIcon } from './LineIcon'

/** The most a card leans toward the pointer, in degrees. */
const MAX_TILT = 6

/** Leans a card toward a mouse pointer moving over it. Touch and pen leave cards flat. */
function tiltToward(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  const across = (event.clientX - box.left) / box.width - 0.5
  const down = (event.clientY - box.top) / box.height - 0.5
  card.style.setProperty('--tilt-x', `${(-down * MAX_TILT * 2).toFixed(2)}deg`)
  card.style.setProperty('--tilt-y', `${(across * MAX_TILT * 2).toFixed(2)}deg`)
}

function settle(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--tilt-x')
  event.currentTarget.style.removeProperty('--tilt-y')
}

/**
 * What Mercury takes on for its partners, as a grid of cards. The cards rise in with their
 * chapter's reveal; with motion on, each icon is then drawn as if by pen, and on screens with
 * a mouse a card leans toward the pointer.
 */
export function PartnerDuties({ items }: { items: IconCardContent[] }) {
  const grid = useRef<HTMLUListElement>(null)
  const motionEnabled = useDrawWhenSeen(grid)

  return (
    <ul ref={grid} className="mt-9 grid gap-4 tab:grid-cols-2 desk:grid-cols-3 desk:gap-5" data-draw-group>
      {items.map((duty, index) => (
        <li key={index} data-reveal>
          <article
            className="card duty"
            onPointerMove={motionEnabled ? tiltToward : undefined}
            onPointerLeave={motionEnabled ? settle : undefined}
          >
            {isLineIconKey(duty.icon) && (
              <span className="duty__icon">
                <LineIcon icon={duty.icon} />
              </span>
            )}
            <h3 className="display-md mt-5">{duty.title}</h3>
            <p className="mt-2 text-ink-soft">{duty.body}</p>
          </article>
        </li>
      ))}
    </ul>
  )
}
