'use client'

import gsap from 'gsap'
import { useEffect, useRef, type CSSProperties } from 'react'

import { burstAt, drawWithin } from '@/components/motion/effects'
import { useMotion } from '@/components/motion/MotionProvider'
import type { ValueContent } from '@/content/types'
import { isValueIconKey, type ValueIconKey } from '@/content/value-icons'

/** How far down the screen the rail's leading end sits. A value wakes as its node rises past this line. */
const REACH_LINE = 0.72
/**
 * A value's card arrives while its node travels this stretch of the screen: from just inside
 * the bottom edge to a little before the reach line, so the card is in place, and readable,
 * by the time the rail gets to it. Fractions of the viewport height.
 */
const CARD_ARRIVES_FROM = 0.96
const CARD_ARRIVES_UNTIL = REACH_LINE + 0.02

/** Line icons on a 24-unit grid, one path per pen stroke. The shapes are from the Lucide icon set. */
const ICON_STROKES: Record<ValueIconKey, string[]> = {
  shield: [
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    'm9 12 2 2 4-4',
  ],
  'cold-chain': [
    'M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z',
    'M2 12h6.5L10 9',
    'm7 3 3 6h2',
    'm7 21 3-6-1.5-3',
    'M10 4 8.75 6.5 6 6',
    'm10 20-1.25-2.5L6 18',
    'm4 10 1.5 2L4 14',
    'M10.585 15H10',
  ],
  handshake: [
    'm14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4',
    'M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3',
    'm11 17 2 2a1 1 0 1 0 3-3',
    'm21 3 1 11h-2',
    'M3 4h8',
  ],
  heart: [
    'M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5',
    'M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27',
  ],
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

interface CoreValuesProps {
  items: ValueContent[]
}

/**
 * The company's values as stations on a rail. With motion on, everything follows the scroll,
 * forwards and back: the rail fills, each value's card rises into place as the rail nears it,
 * and when the rail reaches the value its node lights up and its icon is drawn by pen (once).
 * With motion off it is a plain, complete list.
 *
 * What a value looks like in each state is in globals.css; this only reports the states.
 */
export function CoreValues({ items }: CoreValuesProps) {
  const list = useRef<HTMLUListElement>(null)
  const { tier } = useMotion()
  const motionEnabled = tier !== null && tier !== 'static'

  useEffect(() => {
    const root = list.current
    if (!root || !motionEnabled) return

    const stations = [...root.querySelectorAll<HTMLElement>('[data-value]')].flatMap((row) => {
      const node = row.querySelector<HTMLElement>('[data-value-node]')
      return node ? [{ row, node, written: new Map<string, string>() }] : []
    })

    /** Sets a custom property on a value's row, only when it has changed, so a still page costs no restyle. */
    const write = (station: (typeof stations)[number], property: '--arrive' | '--segment', value: string) => {
      if (station.written.get(property) === value) return
      station.written.set(property, value)
      station.row.style.setProperty(property, value)
    }

    // Measuring the page every frame is only worth it while the list can be seen.
    let onScreen = false
    const watcher = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries.at(-1)?.isIntersecting)
    })
    watcher.observe(root)

    const wake = (row: HTMLElement, node: HTMLElement) => {
      row.dataset.woken = ''
      void burstAt(node)
      // The strokes stay hidden until the pen is on the paper, so the finished icon never flashes first.
      void drawWithin(node).then(() => {
        row.dataset.drawn = ''
      })
    }

    const follow = () => {
      if (!onScreen) return

      const viewportHeight = window.innerHeight
      // At the very end of the page nothing can rise any further, so every value counts as
      // reached there: on a very tall screen the last node may never get up to the line.
      const atPageEnd = window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 1
      const reach = atPageEnd ? Infinity : viewportHeight * REACH_LINE
      const centres = stations.map(({ node }) => {
        const box = node.getBoundingClientRect()
        return box.top + box.height / 2
      })

      stations.forEach((station, index) => {
        const centre = centres[index]
        const next = centres[index + 1]
        if (centre === undefined) return

        const reached = centre <= reach
        station.row.toggleAttribute('data-reached', reached)
        if (reached && station.row.dataset.woken === undefined) wake(station.row, station.node)

        const arrived = atPageEnd
          ? 1
          : clamp01(
              (viewportHeight * CARD_ARRIVES_FROM - centre) /
                (viewportHeight * (CARD_ARRIVES_FROM - CARD_ARRIVES_UNTIL)),
            )
        write(station, '--arrive', arrived.toFixed(3))

        // The stretch of rail from this node to the next one. The last node has none.
        if (next === undefined) return
        const filled = atPageEnd ? 1 : clamp01((reach - centre) / (next - centre))
        write(station, '--segment', filled.toFixed(3))
      })
    }

    gsap.ticker.add(follow)
    return () => {
      gsap.ticker.remove(follow)
      watcher.disconnect()
      // Hand the list back to the stylesheet, which draws it complete. Values already woken
      // stay woken, so their burst and pen stroke are not replayed if this starts again.
      stations.forEach(({ row }) => {
        row.style.removeProperty('--segment')
        row.style.removeProperty('--arrive')
      })
    }
  }, [motionEnabled])

  return (
    <ul ref={list} className="values-rail" style={{ '--count': items.length } as CSSProperties}>
      {items.map((value, index) => {
        const number = String(index + 1).padStart(2, '0')

        return (
          <li key={index} className="value" style={{ '--i': index } as CSSProperties} data-value>
            <span className="value__node" data-value-node aria-hidden="true">
              {isValueIconKey(value.icon) ? (
                <svg viewBox="0 0 24 24">
                  {ICON_STROKES[value.icon].map((stroke) => (
                    <path key={stroke} data-draw d={stroke} />
                  ))}
                </svg>
              ) : (
                number
              )}
            </span>
            <article className="card value__card">
              <span className="value__numeral" aria-hidden="true">
                {number}
              </span>
              <h3 className="display-md pe-14">{value.title}</h3>
              <p className="mt-2 text-ink-soft">{value.body}</p>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
