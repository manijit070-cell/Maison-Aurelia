import { useEffect, useRef, useState } from 'react'

const PLATE_URLS = [
  '/images/scroll/plate-2-splash.jpg',
  '/images/scroll/plate-3-tilt.jpg',
  '/images/scroll/plate-4-ripples.jpg',
] as const

const IW = 1344
const IH = 756

interface Ember {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  alpha: number
  bokeh: boolean
}

interface SunMote {
  t: number
  offset: number
  speed: number
  size: number
  alpha: number
}

interface SplashDroplet {
  angle: number
  radius: number
  size: number
  speed: number
  phase: number
}

function createEmbers(): Ember[] {
  return Array.from({ length: 30 }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280
    const r1 = seed / 233280
    const r2 = ((seed * 7 + 131) % 233280) / 233280
    const r3 = ((seed * 13 + 71) % 233280) / 233280
    return {
      x: r1,
      y: r2,
      r: i % 5 === 0 ? 3.2 + r3 * 4.5 : 0.9 + r3 * 1.9,
      speed: 0.014 + r3 * 0.026,
      drift: (r1 - 0.5) * 0.024,
      phase: r2 * Math.PI * 2,
      alpha: i % 5 === 0 ? 0.14 + r3 * 0.12 : 0.35 + r3 * 0.45,
      bokeh: i % 5 === 0,
    }
  })
}

function createSunMotes(): SunMote[] {
  return Array.from({ length: 22 }, (_, i) => {
    const a = ((i * 7919) % 1000) / 1000
    const b = ((i * 3571) % 1000) / 1000
    return {
      t: a,
      offset: (b - 0.5) * 0.28,
      speed: 0.045 + a * 0.055,
      size: 1.1 + b * 2.2,
      alpha: 0.25 + a * 0.45,
    }
  })
}

function createSplashDroplets(): SplashDroplet[] {
  return Array.from({ length: 16 }, (_, i) => {
    const u = i / 16
    return {
      angle: u * Math.PI * 2,
      radius: 175 + (i % 4) * 44,
      size: 2.2 + (i % 3) * 1.4,
      speed: 0.24 + (i % 3) * 0.08,
      phase: u * 6.28,
    }
  })
}

function createFeatheredPlate(img: HTMLImageElement, isTiltPlate: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = IW
  c.height = IH
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, IW, IH)

  ctx.globalCompositeOperation = 'destination-in'
  const gradX = ctx.createLinearGradient(0, 0, IW, 0)
  const padLeft = isTiltPlate ? 0.14 : 0.1
  gradX.addColorStop(0, 'rgba(0,0,0,0)')
  gradX.addColorStop(padLeft, 'rgba(0,0,0,1)')
  gradX.addColorStop(0.9, 'rgba(0,0,0,1)')
  gradX.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradX
  ctx.fillRect(0, 0, IW, IH)

  const gradY = ctx.createLinearGradient(0, 0, 0, IH)
  const padTop = isTiltPlate ? 0.15 : 0.1
  gradY.addColorStop(0, 'rgba(0,0,0,0)')
  gradY.addColorStop(padTop, 'rgba(0,0,0,1)')
  gradY.addColorStop(0.9, 'rgba(0,0,0,1)')
  gradY.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradY
  ctx.fillRect(0, 0, IW, IH)

  ctx.globalCompositeOperation = 'source-over'
  return c
}

function easeInOut(u: number): number {
  const c = Math.min(Math.max(u, 0), 1)
  return 0.5 - 0.5 * Math.cos(Math.PI * c)
}

export function ScrollVideoCanvas({
  scrollProgressRef,
  activeBeat = 0,
  isCinematic = true,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>
  activeBeat?: number
  isCinematic?: boolean
  reducedMotion?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const platesRef = useRef<Array<HTMLCanvasElement | null>>([null, null, null])
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const [readyCount, setReadyCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    PLATE_URLS.forEach((url, idx) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = url
      img.onload = () => {
        if (cancelled) return
        platesRef.current[idx] = createFeatheredPlate(img, idx === 1)
        setReadyCount((n) => n + 1)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
      pointerRef.current.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const embers = createEmbers()
    const sunMotes = createSunMotes()
    const droplets = createSplashDroplets()

    let width = 0
    let height = 0
    let dpr = 1
    let rafId: number | null = null
    let smoothP = isCinematic ? scrollProgressRef.current : 0
    const startMs = performance.now()

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = Math.max(canvas.clientHeight, 1)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
    }

    const drawPlate = (
      plate: HTMLCanvasElement,
      alpha: number,
      pivotX: number,
      pivotY: number,
      targetX: number,
      targetY: number,
      angleDeg: number,
      scale: number,
    ) => {
      if (alpha <= 0.005) return
      ctx.save()
      ctx.globalAlpha = Math.min(1, Math.max(0, alpha))
      ctx.translate(targetX, targetY)
      ctx.rotate((angleDeg * Math.PI) / 180)
      ctx.scale(scale, scale)
      ctx.drawImage(plate, -pivotX, -pivotY, IW, IH)
      ctx.restore()
    }

    const P2 = { x: 673, y: 358 }
    const P3 = { x: 408, y: 358 }
    const P4 = { x: 670, y: 352 }
    const TILT = -11.5

    const render = (now: number) => {
      const elapsed = reducedMotion ? 0 : (now - startMs) * 0.001

      const targetP = isCinematic
        ? scrollProgressRef.current
        : activeBeat === 0
          ? 0.08
          : activeBeat === 1
            ? 0.56
            : 0.96

      const prevP = smoothP
      smoothP += (targetP - smoothP) * (reducedMotion ? 1 : 0.14)
      const velocity = Math.min(Math.abs(smoothP - prevP) * 25, 1)

      const ptr = pointerRef.current
      ptr.x += (ptr.tx - ptr.x) * 0.06
      ptr.y += (ptr.ty - ptr.y) * 0.06

      ctx.fillStyle = '#060508'
      ctx.fillRect(0, 0, width, height)

      const isMobile = width < 768
      const baseScale = isMobile
        ? Math.min((width * 1.06) / IW, (height * 0.56) / IH)
        : Math.min((width * 0.92) / IW, (height * 0.92) / IH)

      const stageOffsetX = (width - IW * baseScale) * 0.5
      const stageOffsetY = isMobile
        ? (height - IH * baseScale) * 0.24
        : (height - IH * baseScale) * 0.5

      const parallaxX = reducedMotion ? 0 : ptr.x * (isMobile ? 4 : 9)
      const parallaxY = reducedMotion ? 0 : ptr.y * (isMobile ? 3 : 6)

      const toScreen = (pt: { x: number; y: number }) => ({
        x: stageOffsetX + pt.x * baseScale + parallaxX * 0.45,
        y: stageOffsetY + pt.y * baseScale + parallaxY * 0.45,
      })

      const sP2 = toScreen(P2)
      const sP3 = isMobile ? toScreen(P2) : toScreen(P3)
      const sP4 = toScreen(P4)

      // Subtle living micro-float when idle
      const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.35) * 4 * baseScale
      const [p2, p3, p4] = platesRef.current

      // Ambient warm halo behind current bottle center
      let bottleX = sP2.x
      let bottleY = sP2.y + floatY

      if (smoothP < 0.28) {
        const u = Math.min(Math.max(smoothP / 0.28, 0), 1)
        const sc = baseScale * (0.96 + 0.04 * easeInOut(u))
        if (p2) drawPlate(p2, 1, P2.x, P2.y, sP2.x, sP2.y + floatY, 0, sc)
      } else if (smoothP < 0.52) {
        const u = (smoothP - 0.28) / 0.24
        const t = easeInOut(u)
        const tx = sP2.x + (sP3.x - sP2.x) * t
        const ty = sP2.y + (sP3.y - sP2.y) * t + floatY
        bottleX = tx
        bottleY = ty
        const mix = easeInOut((t - 0.14) / 0.72)

        if (p2) {
          drawPlate(
            p2,
            1 - mix,
            P2.x,
            P2.y,
            tx,
            ty,
            TILT * t,
            baseScale * (1.0 - 0.04 * t),
          )
        }
        if (p3) {
          drawPlate(
            p3,
            mix,
            P3.x,
            P3.y,
            tx,
            ty,
            -TILT * (1 - t),
            baseScale * (0.985 - 0.01 * t),
          )
        }
      } else if (smoothP < 0.66) {
        bottleX = sP3.x
        bottleY = sP3.y + floatY
        if (p3) {
          const u = (smoothP - 0.52) / 0.14
          const sc = baseScale * (0.975 + 0.025 * easeInOut(u))
          drawPlate(p3, 1, P3.x, P3.y, sP3.x, sP3.y + floatY, 0, sc)
        }
      } else if (smoothP < 0.86) {
        const u = (smoothP - 0.66) / 0.2
        const t = easeInOut(u)
        const tx = sP3.x + (sP4.x - sP3.x) * t
        const ty = sP3.y + (sP4.y - sP3.y) * t + floatY
        bottleX = tx
        bottleY = ty
        const mix = easeInOut((t - 0.14) / 0.72)

        if (p3) {
          drawPlate(
            p3,
            1 - mix,
            P3.x,
            P3.y,
            tx,
            ty,
            -TILT * t,
            baseScale * (1.0 - 0.04 * t),
          )
        }
        if (p4) {
          drawPlate(
            p4,
            mix,
            P4.x,
            P4.y,
            tx,
            ty,
            TILT * (1 - t),
            baseScale * (0.965 + 0.035 * t),
          )
        }
      } else {
        bottleX = sP4.x
        bottleY = sP4.y + floatY
        if (p4) {
          const u = (smoothP - 0.86) / 0.14
          const sc = baseScale * (1.0 + 0.022 * easeInOut(u))
          drawPlate(p4, 1, P4.x, P4.y, sP4.x, sP4.y + floatY, 0, sc)
        }
      }

      // Specular transition flare peak during morphs + velocity glow
      const morphFlare =
        smoothP >= 0.28 && smoothP <= 0.52
          ? Math.sin(((smoothP - 0.28) / 0.24) * Math.PI)
          : smoothP >= 0.66 && smoothP <= 0.86
            ? Math.sin(((smoothP - 0.66) / 0.2) * Math.PI)
            : 0

      if (!reducedMotion) {
        ctx.save()
        ctx.globalCompositeOperation = 'screen'

        // Soft warm optical bloom behind bottle
        const haloR = (210 + morphFlare * 65 + velocity * 30) * baseScale
        const halo = ctx.createRadialGradient(bottleX, bottleY, 0, bottleX, bottleY, haloR)
        halo.addColorStop(0, `rgba(232, 205, 160, ${0.06 + morphFlare * 0.09})`)
        halo.addColorStop(0.55, `rgba(180, 128, 62, ${0.03 + morphFlare * 0.04})`)
        halo.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = halo
        ctx.fillRect(bottleX - haloR, bottleY - haloR, haloR * 2, haloR * 2)

        // Stage 1: Orbiting golden splash droplet glints around bottle splash
        const splashFade = 1 - Math.min(Math.max((smoothP - 0.32) / 0.18, 0), 1)
        if (splashFade > 0.02) {
          droplets.forEach((d) => {
            const ang = d.angle + elapsed * d.speed + smoothP * 2.1
            const rad = d.radius * baseScale * (0.94 + 0.08 * Math.sin(elapsed * 1.4 + d.phase))
            const dx = bottleX + Math.cos(ang) * rad * 1.24 + parallaxX * 0.9
            const dy = bottleY + Math.sin(ang) * rad * 0.76 + parallaxY * 0.9
            const r = d.size * baseScale * 1.15
            const g = ctx.createRadialGradient(dx - r * 0.25, dy - r * 0.25, 0, dx, dy, r * 2.4)
            g.addColorStop(0, `rgba(255, 244, 214, ${0.75 * splashFade})`)
            g.addColorStop(0.4, `rgba(218, 174, 102, ${0.42 * splashFade})`)
            g.addColorStop(1, 'rgba(0,0,0,0)')
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(dx, dy, r * 2.4, 0, Math.PI * 2)
            ctx.fill()
          })
        }

        // Stage 2: Diagonal sunbeam golden motes matching beam vector
        const beamFade =
          smoothP < 0.32
            ? 0
            : smoothP < 0.48
              ? (smoothP - 0.32) / 0.16
              : smoothP < 0.66
                ? 1
                : Math.max(0, 1 - (smoothP - 0.66) / 0.16)
        if (beamFade > 0.02) {
          sunMotes.forEach((m) => {
            const u = (m.t + elapsed * m.speed) % 1
            const mx = bottleX + (u - 0.35) * 480 * baseScale + m.offset * 160 * baseScale + parallaxX
            const my = bottleY + (u - 0.4) * 340 * baseScale - m.offset * 120 * baseScale + parallaxY
            const fadeEdge = Math.sin(u * Math.PI) * beamFade
            ctx.fillStyle = `rgba(248, 224, 176, ${m.alpha * fadeEdge})`
            ctx.beginPath()
            ctx.arc(mx, my, m.size * Math.max(baseScale, 0.75), 0, Math.PI * 2)
            ctx.fill()
          })
        }

        // Stage 3: Live expanding concentric water ripples beneath sP4
        const rippleFade = Math.min(Math.max((smoothP - 0.68) / 0.16, 0), 1)
        if (rippleFade > 0.02) {
          const poolX = sP4.x + parallaxX * 0.25
          const poolY = stageOffsetY + 602 * baseScale + parallaxY * 0.25
          for (let ring = 0; ring < 4; ring++) {
            const phase = (elapsed * 0.26 + ring / 4) % 1
            const rx = (56 + phase * 330) * baseScale
            const ry = rx * 0.18
            const ringAlpha = Math.sin(phase * Math.PI) * 0.28 * rippleFade
            ctx.strokeStyle = `rgba(232, 205, 160, ${ringAlpha})`
            ctx.lineWidth = Math.max(0.8, (1.8 - phase * 1.1) * baseScale)
            ctx.beginPath()
            ctx.ellipse(poolX, poolY, rx, ry, 0, 0, Math.PI * 2)
            ctx.stroke()
          }
        }

        // Subtle floating depth-of-field amber embers across full showcase
        embers.forEach((e) => {
          const ey = ((e.y - elapsed * e.speed + 10) % 1) * height
          const ex = ((e.x + Math.sin(elapsed * 0.8 + e.phase) * e.drift + 10) % 1) * width + parallaxX * (e.bokeh ? 0.6 : 1.1)
          if (e.bokeh) {
            const rg = ctx.createRadialGradient(ex, ey, 0, ex, ey, e.r * 2.8)
            rg.addColorStop(0, `rgba(232, 205, 160, ${e.alpha})`)
            rg.addColorStop(1, 'rgba(232, 205, 160, 0)')
            ctx.fillStyle = rg
            ctx.beginPath()
            ctx.arc(ex, ey, e.r * 2.8, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillStyle = `rgba(247, 232, 198, ${e.alpha * (0.65 + 0.35 * Math.sin(elapsed * 2 + e.phase))})`
            ctx.beginPath()
            ctx.arc(ex, ey, e.r, 0, Math.PI * 2)
            ctx.fill()
          }
        })

        ctx.restore()
      }

      if (!document.hidden) {
        rafId = window.requestAnimationFrame(render)
      } else {
        rafId = null
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    const onVisibility = () => {
      if (!document.hidden && rafId === null) {
        rafId = window.requestAnimationFrame(render)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(render)
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [scrollProgressRef, activeBeat, isCinematic, reducedMotion, readyCount])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}
