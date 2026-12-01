import type { LineIconKey } from '@/content/line-icons'

/** Line icons on a 24-unit grid, one path per pen stroke. */
const ICON_STROKES: Record<LineIconKey, string[]> = {
  // A page with a folded corner and two lines of text, sealed with a rosette.
  regulatory: [
    'M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4',
    'M13 3l5 5v3',
    'M13 3v5h5',
    'M8.5 9.5h2.5',
    'M8.5 13h4',
    'M17 14a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
    'M15.5 19.6 15 23l2-1 2 1-.5-3.4',
  ],
  // A cargo ship with its bridge and mast, riding a wave.
  importation: [
    'M3 13h18l-2.2 4.5H5.2z',
    'M6 13V9h8v4',
    'M10 9V5h3',
    'M2 21c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1 2.5-1 4-1',
  ],
  // A delivery truck: the box, the cab and two wheels.
  distribution: [
    'M2 6h11v10H2z',
    'M13 9h4l4 4v3h-8',
    'M6.5 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
    'M17 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  ],
  // A megaphone with its handle and two sound waves.
  promotion: [
    'M3 10v4h3l8 4V6l-8 4z',
    'M6 14l1.2 5h2.6l-1.1-4.2',
    'M17.5 9.5a3.5 3.5 0 0 1 0 5',
    'M20 7a7 7 0 0 1 0 10',
  ],
  // A laboratory flask with its rim, the liquid line and two rising bubbles.
  science: [
    'M9 3h6',
    'M10 3v6L4.6 18.4A1.7 1.7 0 0 0 6.1 21h11.8a1.7 1.7 0 0 0 1.5-2.6L14 9V3',
    'M7 15h10',
    'M11 18h.01',
    'M14 17h.01',
  ],
  // A chart whose line climbs to an arrowhead.
  marketing: ['M3 3v18h18', 'M7 15l4-4 3 3 6-7', 'M15 7h5v5'],
  // A briefcase with its handle, seam and clasp.
  affairs: [
    'M3 8h18v12H3z',
    'M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3',
    'M3 13h18',
    'M10.5 12v2.5h3V12',
  ],
  // A warehouse under a pitched roof, with a snowflake on its door.
  coldchain: [
    'M3 10l9-6 9 6',
    'M5 9v12h14V9',
    'M12 11v8',
    'M8.5 13l7 4',
    'M15.5 13l-7 4',
  ],
  // A gateway with an arrow passing through it.
  access: ['M6 21V7a6 6 0 0 1 12 0v14', 'M3 21h18', 'M2 14h12', 'M11 11l3 3-3 3'],
  // Two hands meeting in a handshake.
  licensing: [
    'M2 12l4-4 3 1',
    'M22 12l-4-4-5 1.5-3.5 3a1.5 1.5 0 0 0 2 2.2L14 13',
    'M6 8v7l5 4 2.5-1.5',
    'M18 8v7l-3 2.5',
  ],
}

/**
 * One line icon. Its strokes are marked `data-draw`, so a surrounding drawing group can
 * draw them as if by pen (see useDrawWhenSeen).
 */
export function LineIcon({ icon }: { icon: LineIconKey }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICON_STROKES[icon].map((stroke) => (
        <path key={stroke} data-draw d={stroke} />
      ))}
    </svg>
  )
}
