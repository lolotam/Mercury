// Minimal typing for the parts of mo.js this project uses; the package ships no types.
declare module '@mojs/core' {
  type Delta = Record<number, number>

  interface BurstChildOptions {
    shape?: string
    radius?: number | Delta
    fill?: string | string[]
    duration?: number
    easing?: string
  }

  interface BurstOptions {
    parent?: HTMLElement
    left?: number
    top?: number
    radius?: number | Delta
    count?: number
    children?: BurstChildOptions
    onComplete?: () => void
  }

  interface Burst {
    el: HTMLElement
    play(): this
  }

  const mojs: { Burst: new (options?: BurstOptions) => Burst }
  export default mojs
}
