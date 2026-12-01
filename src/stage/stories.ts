import { pose, type StagePose } from './pose'
import type { LayoutRange } from './quality'
import type { ChapterMode, ChapterPoses } from './story-timeline'

export type StoryId = 'home' | 'about' | 'mission-vision'

export interface ChapterPlan {
  /** Matches the `data-chapter` attribute of the section it choreographs. */
  id: string
  mode: ChapterMode
  poses: Record<LayoutRange, ChapterPoses>
}

export interface GlobePlacement {
  x: number
  y: number
  /** Fraction of the viewport height. The scene also caps it to the viewport width. */
  radius: number
}

export const globePlacement: Record<LayoutRange, GlobePlacement> = {
  desktop: { x: 0.2, y: -0.02, radius: 0.36 },
  tablet: { x: 0, y: -0.2, radius: 0.27 },
  phone: { x: 0, y: 0.17, radius: 0.24 },
}

/** The logo's own lean: the capsule's cap tips to the left. */
const LOGO_LEAN = 0.24
/** Lying on its side with the cap pointing down-left, toward the partner cards. */
const POURING = 2.0

const held = (enter: StagePose, exitChanges: Partial<StagePose> = {}): ChapterPoses => ({
  enter,
  exit: { ...enter, ...exitChanges },
})

const gone = (changes: Partial<StagePose> = {}): StagePose =>
  pose({ x: 0, y: -0.34, scale: 0.12, capsule: 0, ...changes })

const home: ChapterPlan[] = [
  {
    id: 'hero',
    mode: 'pin',
    poses: {
      desktop: held(pose({ x: 0.24, y: -0.02, scale: 0.6, roll: LOGO_LEAN, tilt: 0.1, fill: 0.42 }), {
        spin: 0.9,
        roll: 0.32,
      }),
      tablet: held(pose({ x: 0.2, y: -0.25, scale: 0.4, roll: LOGO_LEAN, tilt: 0.1, fill: 0.42 }), {
        spin: 0.9,
      }),
      phone: held(pose({ x: 0, y: 0.27, scale: 0.25, roll: LOGO_LEAN, tilt: 0.1, fill: 0.42 }), {
        spin: 0.9,
      }),
    },
  },
  {
    id: 'about',
    mode: 'pin',
    // Desktops: in the gap between the text and the picture. The company's figures sit
    // beneath the text here, so the capsule scatters its particles as the chapter ends.
    poses: {
      desktop: held(pose({ x: 0.06, y: 0, scale: 0.34, roll: -0.5, tilt: 0.25, spin: 1.4, fill: 0.5 }), {
        spin: 2.0,
        roll: -0.4,
        particles: 1,
      }),
      tablet: held(pose({ x: 0, y: -0.3, scale: 0.24, roll: -0.5, tilt: 0.25, spin: 1.4, fill: 0.5 }), {
        spin: 2.0,
        particles: 1,
      }),
      phone: held(pose({ x: 0.2, y: 0.27, scale: 0.22, roll: -0.5, tilt: 0.25, spin: 1.4, fill: 0.5 }), {
        spin: 2.0,
        particles: 1,
      }),
    },
  },
  {
    id: 'services',
    mode: 'pin',
    // The capsule steps out while the service clips play.
    poses: {
      desktop: held(gone({ spin: 2.3 })),
      tablet: held(gone({ spin: 2.3 })),
      phone: held(gone({ spin: 2.3 })),
    },
  },
  {
    id: 'why-partner',
    mode: 'flow',
    // The cards take the whole width, so the capsule stays out of the way.
    poses: {
      desktop: { enter: gone({ spin: 2.45 }) },
      tablet: { enter: gone({ spin: 2.45 }) },
      phone: { enter: gone({ spin: 2.45 }) },
    },
  },
  {
    id: 'capabilities',
    mode: 'flow',
    // Another full-width grid; the capsule stays away until the globe chapter.
    poses: {
      desktop: { enter: gone({ spin: 2.52 }) },
      tablet: { enter: gone({ spin: 2.52 }) },
      phone: { enter: gone({ spin: 2.52 }) },
    },
  },
  {
    id: 'reach',
    mode: 'pin',
    poses: {
      desktop: held(
        pose({ x: -0.04, y: 0.32, scale: 0.13, roll: -0.9, spin: 2.6, dark: 1, globe: 1, globeTurn: -1.15 }),
        { x: 0.2, y: 0.14, scale: 0.1, roll: LOGO_LEAN, spin: 3.2, globeTurn: 0, routes: 1 },
      ),
      tablet: held(
        pose({ x: -0.28, y: 0.02, scale: 0.1, roll: -0.9, spin: 2.6, dark: 1, globe: 1, globeTurn: -1.15 }),
        { x: 0, y: -0.07, scale: 0.08, roll: LOGO_LEAN, spin: 3.2, globeTurn: 0, routes: 1 },
      ),
      phone: held(
        pose({ x: -0.3, y: 0.38, scale: 0.08, roll: -0.9, spin: 2.6, dark: 1, globe: 1, globeTurn: -1.15 }),
        { x: 0, y: 0.27, scale: 0.07, roll: LOGO_LEAN, spin: 3.2, globeTurn: 0, routes: 1 },
      ),
    },
  },
  {
    id: 'partners',
    mode: 'pin',
    poses: {
      desktop: held(pose({ x: 0.37, y: 0.3, scale: 0.26, roll: POURING, tilt: 0.2, spin: 3.4, fill: 0.5 }), {
        open: 1,
        orbs: 1,
        fill: 0.2,
      }),
      tablet: held(pose({ x: 0.34, y: 0.35, scale: 0.18, roll: POURING, tilt: 0.2, spin: 3.4, fill: 0.5 }), {
        open: 1,
        orbs: 1,
        fill: 0.2,
      }),
      phone: held(pose({ x: 0.3, y: 0.37, scale: 0.14, roll: POURING, tilt: 0.2, spin: 3.4, fill: 0.5 }), {
        open: 1,
        orbs: 1,
        fill: 0.2,
      }),
    },
  },
  {
    id: 'purpose',
    mode: 'pin',
    poses: {
      desktop: held(pose({ x: 0.28, y: -0.02, scale: 0.46, roll: 0.35, tilt: 0.1, spin: 6.0, ribbon: 1 }), {
        spin: 6.6,
      }),
      tablet: held(pose({ x: 0.26, y: -0.28, scale: 0.32, roll: 0.35, tilt: 0.1, spin: 6.0, ribbon: 1 }), {
        spin: 6.6,
      }),
      phone: held(pose({ x: 0.26, y: 0.27, scale: 0.22, roll: 0.35, tilt: 0.1, spin: 6.0, ribbon: 1 }), {
        spin: 6.6,
      }),
    },
  },
  {
    id: 'contact',
    mode: 'flow',
    poses: {
      desktop: { enter: gone({ spin: 7.2, ribbon: 0.3 }) },
      tablet: { enter: gone({ spin: 7.2, ribbon: 0.3 }) },
      phone: { enter: gone({ spin: 7.2 }) },
    },
  },
]

const about: ChapterPlan[] = [
  {
    id: 'about-hero',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: 0.27, y: -0.02, scale: 0.52, roll: -0.3, tilt: 0.1, spin: 0.4 }) },
      tablet: { enter: pose({ x: 0.24, y: -0.24, scale: 0.34, roll: -0.3, tilt: 0.1, spin: 0.4 }) },
      phone: { enter: pose({ x: 0.24, y: 0.27, scale: 0.24, roll: -0.3, tilt: 0.1, spin: 0.4 }) },
    },
  },
  {
    id: 'about-story',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: -0.3, y: 0, scale: 0.42, roll: 0.5, tilt: 0.2, spin: 1.8, ribbon: 0.5 }) },
      tablet: { enter: gone({ spin: 1.8, ribbon: 0.5 }) },
      phone: { enter: gone({ spin: 1.8, ribbon: 0.4 }) },
    },
  },
  {
    id: 'about-services',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: 0.38, y: 0.26, scale: 0.22, roll: 1.1, tilt: 0.2, spin: 3.0 }) },
      tablet: { enter: gone({ spin: 3.0 }) },
      phone: { enter: gone({ spin: 3.0 }) },
    },
  },
  {
    id: 'about-location',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: 0.3, y: 0, scale: 0.36, roll: LOGO_LEAN, tilt: 0.1, spin: 4.2, ribbon: 0.4 }) },
      tablet: { enter: gone({ spin: 4.2, ribbon: 0.4 }) },
      phone: { enter: gone({ spin: 4.2, ribbon: 0.3 }) },
    },
  },
]

const missionVision: ChapterPlan[] = [
  {
    id: 'mv-hero',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: 0.27, y: -0.02, scale: 0.5, roll: 0.3, tilt: 0.1, spin: 0.3, ribbon: 1 }) },
      tablet: { enter: pose({ x: 0.24, y: -0.24, scale: 0.34, roll: 0.3, tilt: 0.1, spin: 0.3, ribbon: 1 }) },
      phone: { enter: pose({ x: 0.24, y: 0.27, scale: 0.24, roll: 0.3, tilt: 0.1, spin: 0.3, ribbon: 1 }) },
    },
  },
  {
    id: 'mv-mission',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: -0.3, y: 0, scale: 0.42, roll: -0.4, tilt: 0.2, spin: 1.6, fill: 0.7 }) },
      tablet: { enter: gone({ spin: 1.6, ribbon: 0.4 }) },
      phone: { enter: gone({ spin: 1.6, ribbon: 0.3 }) },
    },
  },
  {
    id: 'mv-vision',
    mode: 'flow',
    poses: {
      desktop: { enter: pose({ x: 0.3, y: 0, scale: 0.42, roll: 0.4, tilt: 0.2, spin: 3.0, fill: 0.3 }) },
      tablet: { enter: gone({ spin: 3.0, ribbon: 0.4 }) },
      phone: { enter: gone({ spin: 3.0, ribbon: 0.3 }) },
    },
  },
  {
    id: 'mv-values',
    mode: 'flow',
    poses: {
      // Beside the values, filling up as they arrive.
      desktop: { enter: pose({ x: 0.33, y: 0, scale: 0.4, roll: 0.25, tilt: 0.15, spin: 4.4, fill: 0.95, ribbon: 0.4 }) },
      tablet: { enter: gone({ spin: 4.4, ribbon: 0.4 }) },
      phone: { enter: gone({ spin: 4.4, ribbon: 0.3 }) },
    },
  },
]

export const stories: Record<StoryId, ChapterPlan[]> = {
  home,
  about,
  'mission-vision': missionVision,
}
