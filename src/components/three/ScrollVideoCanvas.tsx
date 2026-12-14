import { useEffect, useRef, useState } from 'react'

const PLATE_URLS = [
  '/images/scroll/plate-2-splash.jpg',
  '/images/scroll/plate-3-tilt.jpg',
  '/images/scroll/plate-4-ripples.jpg',
] as const

const IW = 1344
const IH = 756

function createFeatheredPlate(img: HTMLImageElement, isTiltPlate: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = IW
  c.height = IH
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, IW, IH)

  ctx.globalCompositeOperation = 'destination-in'
  const gradX = ctx.createLinearGradient(0, 0, IW, 0)
  const padLeft = isTiltPlate ? 0.12 : 0.08
  gradX.addColorStop(0, 'rgba(0,0,0,0)')
  gradX.addColorStop(padLeft, 'rgba(0,0,0,1)')
  gradX.addColorStop(0.92, 'rgba(0,0,0,1)')
  gradX.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradX
  ctx.fillRect(0, 0, IW, IH)

  const gradY = ctx.createLinearGradient(0, 0, 0, IH)
  const padTop = isTiltPlate ? 0.14 : 0.08
  gradY.addColorStop(0, 'rgba(0,0,0,0)')
  gradY.addColorStop(padTop, 'rgba(0,0,0,1)')
  gradY.addColorStop(0.92, 'rgba(0,0,0,1)')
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
}: {
  scrollProgressRef: React.MutableRefObject<number>
  activeBeat?: number
  isCinematic?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const platesRef = useRef<Array<HTMLCanvasElement | null>>([null, null, null])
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
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let rafId: number | null = null
    let smoothP = isCinematic ? scrollProgressRef.current : 0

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
    const TILT = -12.2

    const render = () => {
      const targetP = isCinematic
        ? scrollProgressRef.current
        : activeBeat === 0
          ? 0.1
          : activeBeat === 1
            ? 0.56
            : 0.96

      smoothP += (targetP - smoothP) * 0.14

      ctx.fillStyle = '#060508'
      ctx.fillRect(0, 0, width, height)

      const isMobile = width < 768
      const baseScale = isMobile
        ? Math.min((width * 1.18) / IW, (height * 0.62) / IH)
        : Math.min((width * 0.94) / IW, (height * 0.94) / IH)

      const stageOffsetX = (width - IW * baseScale) * 0.5
      const stageOffsetY = isMobile
        ? (height - IH * baseScale) * 0.36
        : (height - IH * baseScale) * 0.5

      const toScreen = (pt: { x: number; y: number }) => ({
        x: stageOffsetX + pt.x * baseScale,
        y: stageOffsetY + pt.y * baseScale,
      })

      const sP2 = toScreen(P2)
      const sP3 = isMobile ? toScreen(P2) : toScreen(P3)
      const sP4 = toScreen(P4)

      const [p2, p3, p4] = platesRef.current

      if (smoothP < 0.28) {
        // Stage 1 (0% -> 28%): Immediate Centered Splash Bottle
        if (p2) {
          const u = Math.min(Math.max(smoothP / 0.28, 0), 1)
          const sc = baseScale * (0.97 + 0.035 * easeInOut(u))
          drawPlate(p2, 1, P2.x, P2.y, sP2.x, sP2.y, 0, sc)
        }
      } else if (smoothP < 0.52) {
        // Stage 1 -> 2 (28% -> 52%): Aligned glide from center to left tilt
        const u = (smoothP - 0.28) / 0.24
        const t = easeInOut(u)
        const tx = sP2.x + (sP3.x - sP2.x) * t
        const ty = sP2.y + (sP3.y - sP2.y) * t
        const mix = easeInOut((t - 0.15) / 0.7)

        if (p2) {
          drawPlate(
            p2,
            1 - mix,
            P2.x,
            P2.y,
            tx,
            ty,
            TILT * t,
            baseScale * (1.005 - 0.045 * t),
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
            baseScale * (0.99 - 0.01 * t),
          )
        }
      } else if (smoothP < 0.66) {
        // Stage 2 (52% -> 66%): Sunbeam Left Hold
        if (p3) {
          const u = (smoothP - 0.52) / 0.14
          const sc = baseScale * (0.98 + 0.025 * easeInOut(u))
          drawPlate(p3, 1, P3.x, P3.y, sP3.x, sP3.y, 0, sc)
        }
      } else if (smoothP < 0.86) {
        // Stage 2 -> 3 (66% -> 86%): Aligned glide back to center over water ripples
        const u = (smoothP - 0.66) / 0.2
        const t = easeInOut(u)
        const tx = sP3.x + (sP4.x - sP3.x) * t
        const ty = sP3.y + (sP4.y - sP3.y) * t
        const mix = easeInOut((t - 0.15) / 0.7)

        if (p3) {
          drawPlate(
            p3,
            1 - mix,
            P3.x,
            P3.y,
            tx,
            ty,
            -TILT * t,
            baseScale * (1.005 - 0.04 * t),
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
            baseScale * (0.97 + 0.03 * t),
          )
        }
      } else {
        // Stage 3 (86% -> 100%): Centered Ripple Finale
        if (p4) {
          const u = (smoothP - 0.86) / 0.14
          const sc = baseScale * (1.0 + 0.024 * easeInOut(u))
          drawPlate(p4, 1, P4.x, P4.y, sP4.x, sP4.y, 0, sc)
        }
      }

      if (!document.hidden) {
        rafId = window.requestAnimationFrame(render)
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    rafId = window.requestAnimationFrame(render)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [scrollProgressRef, activeBeat, isCinematic, readyCount])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}
