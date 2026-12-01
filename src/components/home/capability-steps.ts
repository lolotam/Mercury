/** Where the scroll is among the steps of a pinned chapter. */
export interface ScrollStep {
  /** The step the scroll is in, starting at 0. */
  active: number
  /** How far through that step, 0 to 1. */
  local: number
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * Shares a chapter's scroll progress (0 to 1) out between `count` steps of equal length.
 * At the very end the scroll is still in the last step, not in one past it.
 */
export function stepAt(progress: number, count: number): ScrollStep {
  const travelled = clamp01(progress) * count
  const active = Math.min(Math.floor(travelled), count - 1)
  return { active, local: travelled - active }
}

/** The chapter progress at which a step is half-way through: where a jump to that step lands. */
export function middleOfStep(index: number, count: number): number {
  return (index + 0.5) / count
}
