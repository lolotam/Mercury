'use client'

import { useEffect, useRef } from 'react'

import { drawWithin } from '@/components/motion/effects'
import { useMotion } from '@/components/motion/MotionProvider'

/**
 * A flat drawing of the capsule, placed exactly where the 3D capsule appears.
 * With motion on, its outline is drawn as the page opens and it then fades
 * into the real capsule. With motion off it stays, filled in, as the hero artwork.
 */
export function CapsuleArt() {
  const art = useRef<SVGSVGElement>(null)
  const { tier } = useMotion()

  useEffect(() => {
    if (tier === null || tier === 'static' || !art.current) return
    void drawWithin(art.current)
  }, [tier])

  return (
    <svg ref={art} className="capsule-art" viewBox="0 0 100 245" fill="none" aria-hidden="true">
      <defs>
        <clipPath id="capsule-art-body">
          <rect x="6" y="6" width="88" height="233" rx="44" />
        </clipPath>
      </defs>

      <g data-fill clipPath="url(#capsule-art-body)">
        <rect x="6" y="6" width="88" height="112" fill="var(--color-steel)" />
        <path
          d="M6 172c14-7 28-7 44 0s30 7 44 0v67H6z"
          fill="var(--color-crimson)"
        />
        <circle cx="74" cy="168" r="13" fill="var(--color-ember)" />
      </g>

      <g stroke="var(--color-steel)" strokeWidth="3" strokeLinecap="round">
        <rect data-draw x="6" y="6" width="88" height="233" rx="44" />
        <path data-draw d="M6 118h88" />
        <path data-draw d="M6 172c14-7 28-7 44 0s30 7 44 0" stroke="var(--color-crimson)" />
      </g>
    </svg>
  )
}
