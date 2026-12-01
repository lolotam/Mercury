'use client'

import { useRef } from 'react'

import { useDrawWhenSeen } from '@/components/motion/useDrawWhenSeen'
import { isLineIconKey } from '@/content/line-icons'
import type { IconCardContent } from '@/content/types'

import { LineIcon } from './LineIcon'

/**
 * Mercury's core capabilities, as a numbered grid. The cards rise in one after another with
 * their chapter's reveal; with motion on, each icon is then drawn as if by pen. A line in
 * the brand gradient runs under a card while the pointer is over it (see .capability).
 */
export function Capabilities({ items }: { items: IconCardContent[] }) {
  const grid = useRef<HTMLOListElement>(null)
  useDrawWhenSeen(grid)

  return (
    <ol ref={grid} className="capabilities mt-9 grid gap-x-10 tab:grid-cols-2 desk:grid-cols-3" data-draw-group>
      {items.map((capability, index) => (
        <li key={index} className="capability" data-reveal>
          <div className="flex items-start justify-between gap-4">
            {isLineIconKey(capability.icon) ? (
              <span className="capability__icon">
                <LineIcon icon={capability.icon} />
              </span>
            ) : (
              <span />
            )}
            <span className="capability__number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
          <h3 className="display-md mt-6">{capability.title}</h3>
          <p className="mt-2 text-ink-soft">{capability.body}</p>
        </li>
      ))}
    </ol>
  )
}
