import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const TOTAL_FRAMES = 174;
export const INITIAL_UNLOCK_FRAMES = 38;
const STAGE2_BATCH_SIZE = 10;
const SOURCE_TOP_TRIM = 4;

function getFramePath(index: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
  const num = String(clamped + 1).padStart(4, '0');
  return `/frames/frame_${num}.webp`;
}

/**
 * Interleaves frame indices so Stage 1 preloads full 0%..100% keyframe coverage first,
 * eliminating slow-scroll stalls across later scroll chapters while Stage 2 fills in gaps.
 */
function buildInterleavedLoadOrder(): number[] {
  const seen = new Set<number>();
  const order: number[] = [];

  const push = (idx: number) => {
    if (idx >= 0 && idx < TOTAL_FRAMES && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  // Immediate hero start + closing keyframe
  for (let i = 0; i <= 10; i++) push(i);
  push(TOTAL_FRAMES - 1);

  // Coarse 5-frame stride across the entire 174-frame sequence (~35 more key frames)
  for (let i = 0; i < TOTAL_FRAMES; i += 5) push(i);

  // Mid-stride (every 2nd frame) then remaining fill
  for (let i = 0; i < TOTAL_FRAMES; i += 2) push(i);
  for (let i = 0; i < TOTAL_FRAMES; i++) push(i);

  return order;
}

export interface ScrollVideoCanvasProps {
  stageRef: React.RefObject<HTMLElement | null>;
  openingOverlayRef?: React.RefObject<HTMLDivElement | null>;
  leftOverlayRef?: React.RefObject<HTMLDivElement | null>;
  rightOverlayRef?: React.RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
  onChapterChange?: (chapter: number) => void;
  onLoadProgress?: (loadedCount: number, totalCount: number, isReady: boolean) => void;
}

export function ScrollVideoCanvas({
  stageRef,
  openingOverlayRef,
  leftOverlayRef,
  rightOverlayRef,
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
      // Mobile: showcase center flacon sharply above the bottom card without over-zooming
      // Desktop: keep full frame uncropped with natural obsidian blending into side interactive panels
      const scale = isMobile
        ? Math.min((cw * 1.08) / sw, (ch * 0.50) / sh)
        : Math.min(cw / sw, (ch * 0.94) / sh);

      const dw = sw * scale;
      const dh = sh * scale;
      const dx = (cw - dw) * 0.5;
      const dy = isMobile ? Math.max(24, (ch * 0.44 - dh) * 0.5) : (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, SOURCE_TOP_TRIM, sw, sh, dx, dy, dw, dh);

      const featherY = Math.max(16, dh * 0.06);
      const topGrad = ctx.createLinearGradient(0, dy, 0, dy + featherY);
      topGrad.addColorStop(0, 'rgba(7, 6, 8, 1)');
      topGrad.addColorStop(1, 'rgba(7, 6, 8, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(Math.max(0, dx), dy, dw, featherY);

      const bottomGrad = ctx.createLinearGradient(0, dy + dh - featherY, 0, dy + dh);
      bottomGrad.addColorStop(0, 'rgba(7, 6, 8, 0)');
      bottomGrad.addColorStop(1, 'rgba(7, 6, 8, 1)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(Math.max(0, dx), dy + dh - featherY, dw, featherY);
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
          if (cancelled) {
            resolve();
            return;
          }
          const finalize = () => {
            if (!cancelled) {
              images[idx] = img;
            }
            resolve();
          };
          if (typeof img.decode === 'function') {
            img.decode().then(finalize, finalize);
          } else {
            finalize();
          }
        };
        img.onerror = () => resolve();
        img.src = getFramePath(idx);
      });

    let loadedCount = 0;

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

    const loadOrder = buildInterleavedLoadOrder();

    const startInterleavedLoader = async () => {
      // Stage 1: Unlock full timeline keyframe skeleton quickly
      const stage1Slice = loadOrder.slice(0, INITIAL_UNLOCK_FRAMES);
      const stage1Batch = 8;
      for (let i = 0; i < stage1Slice.length; i += stage1Batch) {
        if (cancelled) return;
        const chunk = stage1Slice.slice(i, i + stage1Batch);
        await Promise.all(
          chunk.map((idx) =>
            loadSingleFrame(idx).then(() => {
              loadedCount += 1;
              if (idx === 0 && !cancelled) {
                drawnFrameRef.current = 0;
                drawFrame(0);
              }
            })
          )
        );
        if (!cancelled) {
          onLoadProgressRef.current?.(loadedCount, TOTAL_FRAMES, false);
        }
      }

      if (cancelled) return;
      const currentTarget = drawnFrameRef.current >= 0 ? drawnFrameRef.current : 0;
      drawFrame(currentTarget);
      onLoadProgressRef.current?.(loadedCount, TOTAL_FRAMES, true);

      // Stage 2: Rapidly hydrate all interstitial frames in parallel batches
      for (let i = INITIAL_UNLOCK_FRAMES; i < loadOrder.length; i += STAGE2_BATCH_SIZE) {
        if (cancelled) return;
        const chunk = loadOrder.slice(i, i + STAGE2_BATCH_SIZE);
        await Promise.all(
          chunk.map((idx) =>
            loadSingleFrame(idx).then(() => {
              loadedCount += 1;
            })
          )
        );
        if (!cancelled) {
          onLoadProgressRef.current?.(loadedCount, TOTAL_FRAMES, true);
          if (chunk.includes(drawnFrameRef.current)) {
            drawFrame(drawnFrameRef.current);
          }
        }
      }
    };

    void startInterleavedLoader();

    const triggerEl = stageRef.current;
    const gsapCtx = triggerEl
      ? gsap.context(() => {
          const openingEl = openingOverlayRef?.current ?? null;
          const leftEl = leftOverlayRef?.current ?? null;
          const rightEl = rightOverlayRef?.current ?? null;

          if (openingEl) gsap.set(openingEl, { autoAlpha: 1, y: 0 });
          if (leftEl) gsap.set(leftEl, { autoAlpha: 0, x: -42 });
          if (rightEl) gsap.set(rightEl, { autoAlpha: 0, x: 42 });

          const frameProxy = { frame: 0 };
          // scrub: true gives immediate 1:1 tracking with Lenis inertia — eliminating slow-scroll sticking
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                const nextChapter = p < 0.25 ? 1 : p < 0.50 ? 2 : p < 0.80 ? 3 : 4;
                if (nextChapter !== lastChapterRef.current) {
                  lastChapterRef.current = nextChapter;
                  onChapterChangeRef.current?.(nextChapter);
                }
              },
            },
          });

          // Master 0 -> 173 video scrub across 100 timeline units
          tl.to(
            frameProxy,
            {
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
            },
            0
          );

          // Choreographed interactive UI overlays synced to video beats (zero React re-renders)
          if (openingEl) {
            tl.to(
              openingEl,
              {
                autoAlpha: 0,
                y: -26,
                duration: 14,
                ease: 'power2.out',
              },
              14
            );
          }

          if (rightEl) {
            tl.to(
              rightEl,
              {
                autoAlpha: 1,
                x: 0,
                duration: 18,
                ease: 'power2.out',
              },
              22
            );
          }

          if (leftEl) {
            tl.to(
              leftEl,
              {
                autoAlpha: 1,
                x: 0,
                duration: 18,
                ease: 'power2.out',
              },
              42
            );
          }
        }, stageRef)
      : null;

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      gsapCtx?.revert();
    };
  }, [stageRef, openingOverlayRef, leftOverlayRef, rightOverlayRef, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Aura Noir bottle scroll animation canvas"
      className="block h-full w-full select-none bg-[#070608]"
    />
  );
}
