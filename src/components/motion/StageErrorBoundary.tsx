'use client'

import { Component, type ReactNode } from 'react'

interface StageErrorBoundaryProps {
  /** Called once when the 3D stage fails, so the page can switch to its motion-free form. */
  onFailure: () => void
  children: ReactNode
}

/**
 * The 3D stage is decoration. If its code does not load, or the scene throws
 * while it renders, the page carries on without it instead of going down with it.
 */
export class StageErrorBoundary extends Component<StageErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('The 3D stage failed; continuing without it.', error)
    this.props.onFailure()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
