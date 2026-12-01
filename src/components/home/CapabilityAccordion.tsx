'use client'

import { useRef, type ReactNode } from 'react'

import { isLineIconKey } from '@/content/line-icons'
import type { IconCardContent } from '@/content/types'

import { clipFor, stepNumber } from './capability-clips'
import { CapabilityClip } from './CapabilityClip'
import { LineIcon } from './LineIcon'
import { useScrollSteps } from './useScrollSteps'

interface CapabilityAccordionProps {
  /** The chapter's label, title and introduction. */
  header: ReactNode
  items: IconCardContent[]
}

/**
 * Core capabilities as six rows. While the chapter is pinned, the row the scroll has
 * reached is open, showing its text and clip, and the others are closed to one line; a
 * large numeral beside the heading counts along.
 *
 * Where the chapter is not pinned (motion off, or a screen too small to hold it) every
 * row is open (see .cap-rows in globals.css).
 */
export function CapabilityAccordion({ header, items }: CapabilityAccordionProps) {
  const root = useRef<HTMLDivElement>(null)
  const { active, goTo } = useScrollSteps(root, items.length, (step) => {
    root.current?.style.setProperty('--step', step.local.toFixed(3))
  })
  // Before the first frame, the first capability is the one open.
  const open = active ?? 0

  return (
    <div ref={root} className="cap-accordion" data-reveal>
      <div className="cap-accordion__aside">
        {header}
        <p className="cap-accordion__numeral gradient-text" aria-hidden="true">
          {stepNumber(open)}
        </p>
      </div>

      <ol className="cap-rows">
        {items.map((capability, index) => {
          const clip = clipFor(capability.icon)
          return (
            <li key={index} className="cap-row" data-active={open === index ? '' : undefined}>
              <div className="cap-row__head">
                <span className="cap-number" aria-hidden="true">
                  {stepNumber(index)}
                </span>
                <h3 className="cap-row__title">
                  {/* Only a control while the rows open and close; otherwise every row is open. */}
                  {active === null ? (
                    capability.title
                  ) : (
                    <button
                      type="button"
                      className="cap-row__toggle"
                      aria-expanded={open === index}
                      onClick={() => goTo(index)}
                    >
                      {capability.title}
                    </button>
                  )}
                </h3>
                {isLineIconKey(capability.icon) && (
                  <span className="cap-row__icon" aria-hidden="true">
                    <LineIcon icon={capability.icon} />
                  </span>
                )}
              </div>
              <div className="cap-row__body">
                <div className="cap-row__inner">
                  <p className="cap-row__text">{capability.body}</p>
                  {clip && (
                    <div className="cap-frame">
                      <CapabilityClip
                        src={clip}
                        label={capability.title}
                        index={index}
                        count={items.length}
                        activeStep={active}
                      />
                    </div>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
