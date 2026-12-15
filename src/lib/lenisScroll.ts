import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let activeLenis: Lenis | null = null

/**
 * Initializes one shared Lenis + GSAP ScrollTrigger ticker loop.
 * Returns a cleanup handler that tears down both Lenis and GSAP ticker callbacks.
 */
export function mountLenisScroll(enabled: boolean): () => void {
  if (!enabled) {
    activeLenis = null
    return () => {}
  }

  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.92,
  })

  activeLenis = lenis
  lenis.on('scroll', ScrollTrigger.update)

  const onTick = (timeSeconds: number) => {
    lenis.raf(timeSeconds * 1000)
  }

  gsap.ticker.add(onTick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(onTick)
    lenis.off('scroll', ScrollTrigger.update)
    lenis.destroy()
    if (activeLenis === lenis) {
      activeLenis = null
    }
  }
}

/**
 * Smoothly scrolls to a numeric Y offset via active Lenis inertia, or native fallback.
 */
export function scrollToY(top: number, immediate = false) {
  if (activeLenis && !immediate) {
    activeLenis.scrollTo(top, { duration: 1.15 })
    return
  }
  window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' })
}

export function getActiveLenis(): Lenis | null {
  return activeLenis
}
