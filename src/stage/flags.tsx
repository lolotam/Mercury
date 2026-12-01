import type { ReactNode } from 'react'

/**
 * Small hand-drawn flags for the countries on the globe. Emoji flags are not
 * drawn on Windows, so these are plain SVG. They are icon-sized and
 * simplified: Spain's coat of arms is left out and the US stars are a dot
 * grid, since neither would be legible at this size.
 */

const WIDTH = 30
const HEIGHT = 20

/** Points of a five-pointed star, the first point facing `angle` degrees. */
function star(cx: number, cy: number, radius: number, angle: number): string {
  return Array.from({ length: 10 }, (_, index) => {
    const r = index % 2 === 0 ? radius : radius * 0.382
    const a = ((angle + index * 36) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
}

const usStars = Array.from({ length: 20 }, (_, index) => (
  <circle key={index} cx={1.3 + (index % 5) * 2.4} cy={1.3 + Math.floor(index / 5) * 2.55} r={0.55} fill="#fff" />
))

const flags: Record<string, ReactNode> = {
  italy: (
    <>
      <rect width={10} height={HEIGHT} fill="#009246" />
      <rect x={10} width={10} height={HEIGHT} fill="#fff" />
      <rect x={20} width={10} height={HEIGHT} fill="#CE2B37" />
    </>
  ),
  spain: (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#AA151B" />
      <rect y={5} width={WIDTH} height={10} fill="#F1BF00" />
    </>
  ),
  'united states': (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#fff" />
      {Array.from({ length: 7 }, (_, index) => (
        <rect key={index} y={(index * 2 * HEIGHT) / 13} width={WIDTH} height={HEIGHT / 13} fill="#B22234" />
      ))}
      <rect width={12} height={(HEIGHT * 7) / 13} fill="#3C3B6E" />
      {usStars}
    </>
  ),
  türkiye: (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#E30A17" />
      <circle cx={10.6} cy={10} r={5} fill="#fff" />
      <circle cx={11.85} cy={10} r={4} fill="#E30A17" />
      <polygon points={star(16.6, 10, 2.5, 180)} fill="#fff" />
    </>
  ),
  pakistan: (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#01411C" />
      <rect width={7.5} height={HEIGHT} fill="#fff" />
      <circle cx={19} cy={10.5} r={5.4} fill="#fff" />
      <circle cx={20.6} cy={9} r={4.8} fill="#01411C" />
      <polygon points={star(22.3, 7.6, 1.9, -40)} fill="#fff" />
    </>
  ),
  india: (
    <>
      <rect width={WIDTH} height={HEIGHT / 3} fill="#FF9933" />
      <rect y={HEIGHT / 3} width={WIDTH} height={HEIGHT / 3} fill="#fff" />
      <rect y={(HEIGHT * 2) / 3} width={WIDTH} height={HEIGHT / 3} fill="#138808" />
      <circle cx={15} cy={10} r={2.6} fill="none" stroke="#000080" strokeWidth={0.6} />
      <circle cx={15} cy={10} r={0.6} fill="#000080" />
    </>
  ),
  // The diagonals are drawn as plain white-edged red bars; their offsets would not show at this size.
  'united kingdom': (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#012169" />
      <path d={`M0,0 L${WIDTH},${HEIGHT} M${WIDTH},0 L0,${HEIGHT}`} stroke="#fff" strokeWidth={4} />
      <path d={`M0,0 L${WIDTH},${HEIGHT} M${WIDTH},0 L0,${HEIGHT}`} stroke="#C8102E" strokeWidth={1.6} />
      <path d={`M15,0 V${HEIGHT} M0,10 H${WIDTH}`} stroke="#fff" strokeWidth={6.6} />
      <path d={`M15,0 V${HEIGHT} M0,10 H${WIDTH}`} stroke="#C8102E" strokeWidth={4} />
    </>
  ),
  kuwait: (
    <>
      <rect width={WIDTH} height={HEIGHT / 3} fill="#007A3D" />
      <rect y={HEIGHT / 3} width={WIDTH} height={HEIGHT / 3} fill="#fff" />
      <rect y={(HEIGHT * 2) / 3} width={WIDTH} height={HEIGHT / 3} fill="#CE1126" />
      <polygon points={`0,0 7.5,${HEIGHT / 3} 7.5,${(HEIGHT * 2) / 3} 0,${HEIGHT}`} fill="#000" />
    </>
  ),
}

/** Other spellings an editor might type for the same country. */
const aliases: Record<string, string> = {
  turkey: 'türkiye',
  turkiye: 'türkiye',
  usa: 'united states',
  'united states of america': 'united states',
  us: 'united states',
  uk: 'united kingdom',
  'great britain': 'united kingdom',
  britain: 'united kingdom',
  england: 'united kingdom',
  // Arabic names, for when the site's Arabic copy is turned on.
  'إيطاليا': 'italy',
  'إسبانيا': 'spain',
  'الولايات المتحدة': 'united states',
  'تركيا': 'türkiye',
  'باكستان': 'pakistan',
  'الهند': 'india',
  'المملكة المتحدة': 'united kingdom',
  'الكويت': 'kuwait',
}

function flagKey(country: string): string {
  const key = country.trim().toLowerCase()
  return aliases[key] ?? key
}

/** The flag for a country name, or null when there is no drawing for it. */
export function Flag({ country, className }: { country: string; className?: string }) {
  const drawing = flags[flagKey(country)]
  if (!drawing) return null

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={className} aria-hidden="true" focusable="false">
      {drawing}
    </svg>
  )
}
