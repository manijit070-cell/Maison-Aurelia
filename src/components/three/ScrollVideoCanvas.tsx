import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const TOTAL_FRAMES = 174;
export const INITIAL_UNLOCK_FRAMES = 35;
const STAGE2_BATCH_SIZE = 6;
const SOURCE_TOP_TRIM = 4;

function getFramePath(index: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
  const num = String(clamped + 1).padStart(4, '0');
  return `/frames/frame_${num}.webp`;
}

export interface ScrollVideoCanvasProps {
  stageRef: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  onChapterChange?: (chapter: number) => void;
  onLoadProgress?: (loadedCount: number, totalCount: number, isReady: boolean) => void;
}

export function ScrollVideoCanvas({
  stageRef,
  reducedMotion,
  onChapterChange,
  onLoadProgress,
}: ScrollVideoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const drawnFrameRef = useRef<number>(-1);
  const lastChapterRef = useRef<number>(1);

  const onChapterChangeRef = useRef(onChapterChange);
  const onLoadProgressRef = useRef(onLoadProgress);

  useEffect(() => {
    onChapterChangeRef.current = onChapterChange;
    onLoadProgressRef.current = onLoadProgress;
  }, [onChapterChange, onLoadProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    const images = framesRef.current;

    const findNearestLoaded = (targetIndex: number): HTMLImageElement | null => {
      const exact = images[targetIndex];
      if (exact && exact.complete && exact.naturalWidth > 0) return exact;
      for (let delta = 1; delta < TOTAL_FRAMES; delta++) {
        const before = targetIndex - delta;
        if (before >= 0) {
          const img = images[before];
          if (img && img.complete && img.naturalWidth > 0) return img;
        }
        const after = targetIndex + delta;
        if (after < TOTAL_FRAMES) {
          const img = images[after];
          if (img && img.complete && img.naturalWidth > 0) return img;
        }
      }
      return null;
    };

    const drawFrame = (targetIndex: number) => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(cw * dpr);
      const ph = Math.round(ch * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#070608';
      ctx.fillRect(0, 0, cw, ch);

      const img = findNearestLoaded(targetIndex);
      if (!img) return;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (iw <= 0 || ih <= SOURCE_TOP_TRIM) return;

      const sw = iw;
      const sh = ih - SOURCE_TOP_TRIM;

      const isMobile = cw < 768;
      // Preserve full horizontal composition without over-zooming on mobile or clipping side HUDs on desktop
      const scale = isMobile
        ? Math.min(cw / sw, (ch * 0.56) / sh)
        : Math.min(cw / sw, (ch * 0.92) / sh);

      const dw = sw * scale;
      const dh = sh * scale;
      const dx = (cw - dw) * 0.5;
      const dy = isMobile ? Math.max(76, (ch * 0.58 - dh) * 0.5) : (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, SOURCE_TOP_TRIM, sw, sh, dx, dy, dw, dh);

      // Soft top/bottom vignette feather so frame edges merge seamlessly into #070608
      const feather = Math.max(18, dh * 0.08);
      const topGrad = ctx.createLinearGradient(0, dy, 0, dy + feather);
      topGrad.addColorStop(0, 'rgba(7, 6, 8, 1)');
      topGrad.addColorStop(1, 'rgba(7, 6, 8, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(dx, dy, dw, feather);

      const bottomGrad = ctx.createLinearGradient(0, dy + dh - feather, 0, dy + dh);
      bottomGrad.addColorStop(0, 'rgba(7, 6, 8, 0)');
      bottomGrad.addColorStop(1, 'rgba(7, 6, 8, 1)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(dx, dy + dh - feather, dw, feather);
    };

    const loadSingleFrame = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const existing = images[idx];
        if (existing && existing.complete && existing.naturalWidth > 0) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (!cancelled) {
            images[idx] = img;
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = getFramePath(idx);
      });

    let loadedCount = 0;
    let initialReady = false;

    const handleResize = () => {
      const activeIdx = drawnFrameRef.current >= 0 ? drawnFrameRef.current : 0;
      drawFrame(activeIdx);
    };
    window.addEventListener('resize', handleResize);

    if (reducedMotion) {
      const stillIdx = TOTAL_FRAMES - 1;
      void loadSingleFrame(stillIdx).then(() => {
        if (cancelled) return;
        drawnFrameRef.current = stillIdx;
        drawFrame(stillIdx);
        onChapterChangeRef.current?.(4);
        onLoadProgressRef.current?.(TOTAL_FRAMES, TOTAL_FRAMES, true);
      });
      return () => {
        cancelled = true;
        window.removeEventListener('resize', handleResize);
      };
    }

    const startSequentialLoader = async () => {
      // Stage 1: Load initial unlock frames (0..34) for fast interactive unlock
      const stage1BatchSize = 6;
      for (let start = 0; start < INITIAL_UNLOCK_FRAMES; start += stage1BatchSize) {
        if (cancelled) return;
        const end = Math.min(INITIAL_UNLOCK_FRAMES, start + stage1BatchSize);
        const batch: Promise<void>[] = [];
        for (let i = start; i < end; i++) {
          batch.push(
            loadSingleFrame(i).then(() => {
              loadedCount += 1;
              if (i === 0 && !cancelled) {
                drawnFrameRef.current = 0;
                drawFrame(0);
              }
            })
          );
        }
        await Promise.all(batch);
        if (!cancelled) {
          onLoadProgressRef.current?.(loadedCount, TOTAL_FRAMES, false);
        }
      }

      if (cancelled) return;
      initialReady = true;
      const currentTarget = drawnFrameRef.current >= 0 ? drawnFrameRef.current : 0;
      drawFrame(currentTarget);
      onLoadProgressRef.current?.(loadedCount, TOTAL_FRAMES, true);

      // Stage 2: Stream remaining frames in batches of 6 in the background
      for (let start = INITIAL_UNLOCK_FRAMES; start < TOTAL_FRAMES; start += STAGE2_BATCH_SIZE) {
        if (cancelled) return;
        const end = Math.min(TOTAL_FRAMES, start + STAGE2_BATCH_SIZE);
        const batch: Promise<void>[] = [];
        for (let i = start; i < end; i++) {
          batch.push(
            loadSingleFrame(i).then(() => {
              loadedCount += 1;
            })
          );
        }
        await Promise.all(batch);
        if (!cancelled) {
          onLoadProgressRef.current?.(loadedCount, TOTAL_FRAMES, initialReady);
          // Redraw active frame if user scrubbed onto a frame that just finished decoding
          if (drawnFrameRef.current >= start && drawnFrameRef.current < end) {
            drawFrame(drawnFrameRef.current);
          }
        }
      }
    };

    void startSequentialLoader();

    const triggerEl = stageRef.current;
    const gsapCtx = triggerEl
      ? gsap.context(() => {
          const frameProxy = { frame: 0 };
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.75,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                const nextChapter = p < 0.25 ? 1 : p < 0.55 ? 2 : p < 0.82 ? 3 : 4;
                if (nextChapter !== lastChapterRef.current) {
                  lastChapterRef.current = nextChapter;
                  onChapterChangeRef.current?.(nextChapter);
                }
              },
            },
          });

          tl.to(frameProxy, {
            frame: TOTAL_FRAMES - 1,
            duration: 100,
            ease: 'none',
            onUpdate: () => {
              const target = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameProxy.frame)));
              if (target !== drawnFrameRef.current) {
                drawnFrameRef.current = target;
                drawFrame(target);
              }
            },
          });
        }, stageRef)
      : null;

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      gsapCtx?.revert();
    };
  }, [stageRef, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Aura Noir bottle scroll animation canvas"
      className="block h-full w-full select-none bg-[#070608]"
    />
  );
}
