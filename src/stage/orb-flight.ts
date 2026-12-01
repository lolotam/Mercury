/**
 * Progress of item `index` of `count` when the items start one after another:
 * 0 until its turn comes, 1 once it has finished, for an overall `progress` of 0 to 1.
 * `stagger` is how much of one item's own run passes before the next item starts.
 */
export function staggeredProgress(progress: number, index: number, count: number, stagger: number): number {
  const spread = 1 + stagger * Math.max(count - 1, 0)
  return Math.min(Math.max(progress * spread - index * stagger, 0), 1)
}

/** Each orb leaves the capsule this fraction of one orb's flight after the previous one. */
const ORB_STAGGER = 0.07

/**
 * How far orb `index` of `count` is along its own flight (0 = still in the
 * capsule, 1 = landed) for an overall `orbsProgress` of 0 to 1.
 *
 * The 3D scene and the partner cards both use this curve, so each card appears
 * as its orb comes in to land.
 */
export function orbFlight(orbsProgress: number, index: number, count: number): number {
  return staggeredProgress(orbsProgress, index, count, ORB_STAGGER)
}
