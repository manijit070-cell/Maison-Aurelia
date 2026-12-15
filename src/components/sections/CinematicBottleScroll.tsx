import { useCallback, useRef, useState } from 'react';
import { ArrowRight, Compass, Droplets, Package, ShoppingBag } from 'lucide-react';
import { FRAGRANCES, formatINR } from '../../data/fragrances';
import { useAtelierStore } from '../../store/useAtelierStore';
import {
  INITIAL_UNLOCK_FRAMES,
  ScrollVideoCanvas,
  TOTAL_FRAMES,
} from '../three/ScrollVideoCanvas';
import { scrollToY } from '../../lib/lenisScroll';
import { BlurFade } from '../ui/BlurFade';
import { AtelierReveal, SpotlightSurface } from '../ui/MotionPrimitives';

const FLAGSHIP = FRAGRANCES[1]; // Aura Noir
const flacon50 = FLAGSHIP.variants[1]; // 50ml Eau de Parfum

const CHAPTERS = [
  { id: 1, code: '01', label: 'Splash', progress: 0.04 },
  { id: 2, code: '02', label: 'Sunbeam', progress: 0.34 },
  { id: 3, code: '03', label: 'Profile', progress: 0.65 },
  { id: 4, code: '04', label: 'Ripples', progress: 0.94 },
] as const;

export function CinematicBottleScroll({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [loadState, setLoadState] = useState({
    loaded: 0,
    total: TOTAL_FRAMES,
    ready: false,
  });

  const motionProfile = useAtelierStore((s) => s.motionProfile);
  const setActiveTab = useAtelierStore((s) => s.setActiveTab);
  const addToCart = useAtelierStore((s) => s.addToCart);
  const openBag = useAtelierStore((s) => s.openBag);
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal);

  const isStaticMode = reducedMotion || motionProfile !== 'cinematic';

  const handleReserve50 = useCallback(() => {
    addToCart({
      key: `${FLAGSHIP.id}-${flacon50.id}`,
      perfumeId: FLAGSHIP.id,
      name: FLAGSHIP.name,
      subtitle: FLAGSHIP.subtitle,
      image: FLAGSHIP.image,
      variantId: flacon50.id,
      volume: flacon50.volume,
      price: flacon50.price,
    });
    openBag();
  }, [addToCart, openBag]);

  const jumpToChapter = useCallback(
    (progress: number) => {
      const stageEl = stageRef.current;
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      const stageTop = window.scrollY + rect.top;
      const maxScroll = Math.max(1, stageEl.offsetHeight - window.innerHeight);
      scrollToY(stageTop + progress * maxScroll, isStaticMode);
    },
    [isStaticMode]
  );

  const unlockPercent = Math.min(
    100,
    Math.round((Math.min(loadState.loaded, INITIAL_UNLOCK_FRAMES) / INITIAL_UNLOCK_FRAMES) * 100)
  );
  const activeMeta = CHAPTERS.find((c) => c.id === activeChapter) ?? CHAPTERS[0];

  return (
    <div>
      {/* Pinned 174-Frame Authentic Gemini Video Scroll Film (Perfume-Client Technique) */}
      <section
        ref={stageRef}
        aria-label="Aura Noir bottle scroll film"
        className={`relative w-full bg-[#070608] ${
          isStaticMode ? 'h-[100dvh]' : 'h-[420vh]'
        }`}
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#070608]">
          {/* Non-blocking Stage-1 frame preloader hairline */}
          {!loadState.ready && !isStaticMode && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 z-30 h-[2px] bg-white/10"
            >
              <div
                className="h-full origin-left bg-gradient-to-r from-[#d4af37] to-[#f4dfb0] transition-transform duration-150"
                style={{ transform: `scaleX(${Math.max(0.05, unlockPercent / 100)})` }}
              />
            </div>
          )}

          {/* Direct HiDPI Frame-by-Frame Canvas */}
          <ScrollVideoCanvas
            stageRef={stageRef}
            reducedMotion={isStaticMode}
            onChapterChange={setActiveChapter}
            onLoadProgress={(loaded, total, ready) =>
              setLoadState({ loaded, total, ready })
            }
          />

          {/* Subtle Loader Status Badge while Stage 1 frames unlock */}
          {!loadState.ready && !isStaticMode && (
            <div className="pointer-events-none absolute bottom-5 left-5 z-20 rounded-full border border-white/15 bg-black/60 px-3 py-1 backdrop-blur-md">
              <span className="font-mono-index text-[10px] uppercase tracking-[0.18em] text-[#e5cfac]">
                Buffering Film · {unlockPercent}%
              </span>
            </div>
          )}

          {/* Desktop Right-Edge Chapter Rail */}
          {!isStaticMode && (
            <nav
              aria-label="Film chapters"
              className="absolute top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-end gap-2.5 sm:flex"
            >
              {CHAPTERS.map((ch) => {
                const isActive = ch.id === activeChapter;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.progress)}
                    className="group flex cursor-pointer items-center gap-2 focus:outline-none"
                    aria-label={`Jump to chapter ${ch.code}: ${ch.label}`}
                  >
                    <span
                      className={`font-mono-index text-[10px] uppercase tracking-[0.18em] transition-all ${
                        isActive
                          ? 'text-[#f0d8ab] opacity-100'
                          : 'text-white/40 opacity-0 group-hover:opacity-90'
                      }`}
                    >
                      {ch.code} · {ch.label}
                    </span>
                    <span
                      className={`block rounded-full transition-all ${
                        isActive
                          ? 'h-5 w-1.5 bg-[#e5cfac] shadow-[0_0_10px_rgba(229,207,172,0.55)]'
                          : 'h-2 w-1.5 bg-white/30 group-hover:bg-white/65'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          )}

          {/* Desktop Non-Overlapping Bottom Action Dock (tucked inside lower letterbox below canvas visual) */}
          <div className="pointer-events-none absolute right-0 bottom-4 left-0 z-20 hidden justify-center px-4 sm:flex">
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-[#0e0b10]/85 px-4 py-2 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-2.5 pr-1">
                <span className="font-mono-index text-[10px] uppercase tracking-[0.18em] text-[#d4af37]">
                  {activeMeta.code} · {activeMeta.label}
                </span>
                <span className="h-3 w-px bg-white/15" />
                <span className="text-xs font-medium text-white/90">
                  {FLAGSHIP.name} · {flacon50.volume}
                </span>
                <span className="text-xs font-semibold text-[#e5cfac]">
                  {formatINR(flacon50.price)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleReserve50}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#e5cfac] to-[#c9a875] px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#17120c] transition-transform hover:scale-[1.02]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Order 50ml</span>
              </button>

              <button
                type="button"
                onClick={() => openPerfumeModal(FLAGSHIP.id)}
                className="cursor-pointer rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-[11px] font-medium uppercase tracking-wider text-white/90 transition-colors hover:border-[#e5cfac]/60 hover:text-[#f4dfb0]"
              >
                Explore Notes
              </button>
            </div>
          </div>

          {/* Mobile Editorial Action Card (cleanly positioned below upper canvas without cropping artwork) */}
          <div className="pointer-events-none absolute right-0 bottom-4 left-0 z-20 px-4 sm:hidden">
            <div className="pointer-events-auto rounded-2xl border border-white/15 bg-[#0d0a0f]/92 p-4 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-index text-[10px] uppercase tracking-[0.18em] text-[#d4af37]">
                  {activeMeta.code} · {activeMeta.label}
                </span>
                <span className="text-xs font-semibold text-[#e5cfac]">
                  {flacon50.volume} · {formatINR(flacon50.price)}
                </span>
              </div>

              <h1 className="font-serif-display mt-1 text-xl font-semibold text-white">
                {FLAGSHIP.name}
              </h1>
              <p className="mt-0.5 text-xs text-white/70">
                Bergamot & saffron over Damascus rose, aged oud, and amber resin.
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleReserve50}
                  className="cursor-pointer rounded-full bg-gradient-to-r from-[#e5cfac] to-[#c9a875] py-2 text-[11px] font-bold uppercase tracking-wider text-[#17120c]"
                >
                  Order 50ml
                </button>
                <button
                  type="button"
                  onClick={() => openPerfumeModal(FLAGSHIP.id)}
                  className="cursor-pointer rounded-full border border-white/25 bg-white/5 py-2 text-[11px] font-medium uppercase tracking-wider text-white"
                >
                  Explore Notes
                </button>
              </div>

              {!isStaticMode && (
                <div className="mt-3 flex items-center justify-between gap-1 border-t border-white/10 pt-2.5">
                  {CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => jumpToChapter(ch.progress)}
                      className={`flex-1 cursor-pointer rounded-full py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        activeChapter === ch.id
                          ? 'bg-[#e8cda0] text-[#120e09]'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Home-Tab Maison Gateway Cards (Proper Grid on Mobile & Desktop) */}
      <section className="relative border-t border-[var(--ma-border)] bg-[var(--ma-bg-alt)]/90 px-4 py-10 backdrop-blur-md sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <BlurFade reducedMotion={reducedMotion} direction="up" offset={10}>
              <p className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
                Explore Dedicated Chambers
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[var(--ma-text)] sm:text-3xl">
                Continue into the Atelier.
              </h2>
            </BlurFade>
            <button
              type="button"
              onClick={() => setActiveTab('collection')}
              className="atelier-btn-gold inline-flex w-fit cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider"
            >
              <span>Shop All 7 Extraits</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-5">
            {[
              {
                tab: 'collection' as const,
                icon: Droplets,
                eyebrow: '01 · Vault',
                title: '7 Extraits Collection',
                copy: 'Filter by accord, inspect bottle engraving, and pick 10ml, 50ml, or 100ml decanters.',
              },
              {
                tab: 'coffret' as const,
                icon: Package,
                eyebrow: '02 · Discovery',
                title: 'Tasting Coffret Builder',
                copy: 'Curate a Trio (3 × 10ml, 12% off) or Wardrobe (5 × 10ml, 18% off) velvet coffret.',
              },
              {
                tab: 'concierge' as const,
                icon: Compass,
                eyebrow: '03 · Profiler',
                title: 'Personal Scent Concierge',
                copy: 'Three mood and botanical questions to pair your skin with ideal Maison scents.',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <AtelierReveal key={card.tab} delay={idx * 0.05} reducedMotion={reducedMotion}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(card.tab)}
                    className="block h-full w-full cursor-pointer text-left"
                  >
                    <SpotlightSurface
                      disabled={reducedMotion}
                      className="group flex h-full flex-col justify-between p-4 sm:p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="font-mono-index text-[9px] uppercase tracking-[0.18em] text-[var(--ma-muted)]">
                            {card.eyebrow}
                          </span>
                        </div>
                        <h3 className="font-serif-display mt-3.5 text-xl font-semibold text-[var(--ma-text)] group-hover:text-[var(--ma-accent-strong)]">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ma-muted)]">
                          {card.copy}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ma-accent-strong)]">
                        Enter Section{' '}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </SpotlightSurface>
                  </button>
                </AtelierReveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
