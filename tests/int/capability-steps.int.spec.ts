import { describe, expect, it } from 'vitest'

import { middleOfStep, stepAt } from '@/components/home/capability-steps'

describe('stepAt', () => {
  it('starts in the first step, with none of it played', () => {
    expect(stepAt(0, 6)).toEqual({ active: 0, local: 0 })
  })

  it('reports how far through the current step the scroll is', () => {
    // A quarter of the way through six steps is half-way through the second one.
    const step = stepAt(0.25, 6)

    expect(step.active).toBe(1)
    expect(step.local).toBeCloseTo(0.5)
  })

  it('moves to the next step exactly on the boundary between two', () => {
    expect(stepAt(0.5, 6)).toEqual({ active: 3, local: 0 })
  })

  it('is at the end of the last step, not in a step past it, when the chapter is fully scrolled', () => {
    expect(stepAt(1, 6)).toEqual({ active: 5, local: 1 })
  })

  it('treats scroll positions outside the chapter as its two ends', () => {
    expect(stepAt(-0.4, 6)).toEqual({ active: 0, local: 0 })
    expect(stepAt(1.7, 6)).toEqual({ active: 5, local: 1 })
  })

  it('plays a single step across the whole chapter', () => {
    const step = stepAt(0.3, 1)

    expect(step.active).toBe(0)
    expect(step.local).toBeCloseTo(0.3)
  })
})

describe('middleOfStep', () => {
  it('lands inside the step it was asked for', () => {
    for (let index = 0; index < 6; index += 1) {
      expect(stepAt(middleOfStep(index, 6), 6).active, `step ${index}`).toBe(index)
    }
  })

  it('lands half-way through that step', () => {
    expect(stepAt(middleOfStep(4, 6), 6).local).toBeCloseTo(0.5)
  })
})
