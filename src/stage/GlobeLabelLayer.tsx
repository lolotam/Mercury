import type { RefObject } from 'react'

import { Flag } from './flags'
import type { CountryPlace } from './geo'

/** One element per place, then one for the destination; the scene positions them every frame. */
export type LabelElements = RefObject<(HTMLDivElement | null)[]>

interface GlobeLabelLayerProps {
  places: CountryPlace[]
  /** Name shown where the routes end. */
  destination: string
  elements: LabelElements
}

/**
 * Country names and flags shown over the globe. They are ordinary page elements
 * laid over the canvas, hidden until the scene moves them into place.
 */
export function GlobeLabelLayer({ places, destination, elements }: GlobeLabelLayerProps) {
  const labels = [
    ...places.map(({ country }) => ({ country, destination: false })),
    { country: destination, destination: true },
  ]

  return (
    <div className="globe-labels">
      {labels.map(({ country, destination: isDestination }, index) => (
        <div
          key={`${index}-${country}`}
          ref={(node) => void (elements.current[index] = node)}
          className={isDestination ? 'globe-label globe-label--destination' : 'globe-label'}
          style={{ opacity: 0 }}
        >
          <span>{country}</span>
          <Flag country={country} className="globe-label__flag" />
        </div>
      ))}
    </div>
  )
}
