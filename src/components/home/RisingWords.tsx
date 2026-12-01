import { Fragment, type CSSProperties } from 'react'

interface RisingWordsProps {
  text: string
  /** Added to every word; each word also gets its position as `--word`, for staggered styles. */
  wordClassName?: string
}

/**
 * Splits a heading into words that each rise out of their own mask when the chapter is
 * revealed, so the line appears to slide up into place. The heading's aria-label must carry
 * the whole sentence, so screen readers do not read it word by word.
 */
export function RisingWords({ text, wordClassName }: RisingWordsProps) {
  return (
    <span aria-hidden="true">
      {text.split(/\s+/).map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
            <span
              className={`inline-block ${wordClassName ?? ''}`}
              style={wordClassName ? ({ '--word': index } as CSSProperties) : undefined}
              data-reveal
            >
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </span>
  )
}
