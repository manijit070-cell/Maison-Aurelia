import { useEffect, useRef, useState } from 'react'

const TOTAL_FRAMES = 96
const PRIORITY_FRAMES = [0, 31, 53, 95]

type FrameSet = 'd' | 'm'

function frameUrl(set: FrameSet, index: number): string {
  return `/frames/${set}/f${String(index + 1).padStart(3, '0')}.webp`
}

function buildCoarseToFineQueue(count: number, priority: number[]): number[] {
  const seen = new Set<number>()
  const order: number[] = []
  const push = (i: number) => {
    if (i < 0 || i >= count || seen.has(i)) return
    seen.add(i)
    order.push(i)
  }
  priority.forEach(push)
  for (let stride = 32; stride >= 1; stride /= 2) {
    for (let i = 0; i < count; i += stride) push(i)
  }
  push(count - 1)
  return order
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onerror = () => reject(new Error(`Failed frame: ${src}`))
    img.src = src
    if (typeof img.decode === 'function') {
      img.decode().then(
        () => resolve(img),
        () => {
          if (img.complete && img.naturalWidth > 0) resolve(img)
          else img.onload = () => resolve(img)
        },
      )
    } else {
      img.onload = () => resolve(img)
    }
  })
}

function nearestLoaded(
  frames: Array<HTMLImageElement | null>,
  target: number,
): HTMLImageElement | null {
  if (frames[target]) return frames[target]
  for (let d = 1; d < frames.length; d++) {
    if (frames[target - d]) return frames[target - d]
    if (frames[target + d]) return frames[target + d]
  }
  return null
}

function drawFittedFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  isMobile: boolean,
) {
  const iw = img.naturalWidth
  const ih = img.naturalHeight
  // Fit strictly within safe viewport headroom (upper 70% on mobile so card sits clearly below)
  const targetH = isMobile ? h * 0.7 : h * 0.96
  const s = Math.min(w / iw, targetH / ih)
  const dw = iw * s
  const dh = ih * s
  const dx = (w - dw) * 0.5
  const dy = isMobile ? Math.max(4, (targetH - dh) * 0.45) : (h - dh) * 0.5
  ctx.drawImage(img, dx, dy, dw, dh)

  // Softly melt side & bottom edges into obsidian #060508 when aspect leaves margins
  if (dx > 1) {
    const edge = Math.min(48, dw * 0.14)
    const gl = ctx.createLinearGradient(dx, 0, dx + edge, 0)
    gl.addColorStop(0, '#060508')
    gl.addColorStop(1, 'rgba(6,5,8,0)')
    ctx.fillStyle = gl
    ctx.fillRect(dx - 2, dy, edge + 2, dh)

    const gr = ctx.createLinearGradient(dx + dw - edge, 0, dx + dw, 0)
    gr.addColorStop(0, 'rgba(6,5,8,0)')
    gr.addColorStop(1, '#060508')
    ctx.fillStyle = gr
    ctx.fillRect(dx + dw - edge, dy, edge + 2, dh)
  }
  if (isMobile) {
    const fadeH = Math.max(48, dh * 0.18)
    const gb = ctx.createLinearGradient(0, dy + dh - fadeH, 0, dy + dh + 2)
    gb.addColorStop(0, 'rgba(6,5,8,0)')
    gb.addColorStop(1, '#060508')
    ctx.fillStyle = gb
    ctx.fillRect(0, dy + dh - fadeH, w, fadeH + 4)
  }
}

/**
 * Scrolltide film.md frame-by-frame scrubber:
 * Streams 96 sequential 24fps WebP frames coarse-to-fine (`d/` desktop, `m/` mobile)
 * into HTMLImageElements and paints the nearest decoded frame on a HiDPI canvas.
 */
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
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    Array.from({ length: TOTAL_FRAMES }, () => null),
  )
  const [frameSet, setFrameSet] = useState<FrameSet>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'm' : 'd',
  )
  const [firstReady, setFirstReady] = useState(0)

  // Switch between desktop 16:9 and portrait 3:4 cuts cleanly on viewport breakpoint cross
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setFrameSet(mq.matches ? 'm' : 'd')
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Coarse-to-fine streaming loader (frame 0 first, then resting/keyframes, then 32 -> 1 stride)
  useEffect(() => {
    let cancelled = false
    framesRef.current = Array.from({ length: TOTAL_FRAMES }, () => null)

    const queue = buildCoarseToFineQueue(TOTAL_FRAMES, PRIORITY_FRAMES)
    const firstIdx = queue.shift() ?? 0

    const startWorkers = () => {
      const worker = async () => {
        while (!cancelled && queue.length) {
          const i = queue.shift()
          if (i === undefined) break
          try {
            const img = await loadImage(frameUrl(frameSet, i))
            if (!cancelled) {
              framesRef.current[i] = img
            }
          } catch {
            // Missing frame gracefully uses nearest loaded neighbor
          }
        }
      }
      for (let k = 0; k < 6; k++) {
        void worker()
      }
    }

    loadImage(frameUrl(frameSet, firstIdx))
      .then((img) => {
        if (!cancelled) {
          framesRef.current[firstIdx] = img
          setFirstReady((n) => n + 1)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) startWorkers()
      })

    return () => {
      cancelled = true
    }
  }, [frameSet])

  // Single calibrated rAF loop painting nearest sequential frame smoothly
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

    const render = () => {
      const targetP = isCinematic
        ? scrollProgressRef.current
        : activeBeat === 0
          ? 0.08
          : activeBeat === 1
            ? 0.56
            : 0.96

      smoothP += (targetP - smoothP) * (reducedMotion ? 1 : 0.16)
      const clamped = Math.min(Math.max(smoothP, 0), 1)
      const frameIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(clamped * (TOTAL_FRAMES - 1))),
      )

      ctx.fillStyle = '#060508'
      ctx.fillRect(0, 0, width, height)

      const img = nearestLoaded(framesRef.current, frameIdx)
      if (img) {
        drawFittedFrame(ctx, img, width, height, frameSet === 'm')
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
  }, [frameSet, scrollProgressRef, activeBeat, isCinematic, reducedMotion, firstReady])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}
