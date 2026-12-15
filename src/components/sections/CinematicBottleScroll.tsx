import { useCallback, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Compass, Droplets, Package, ShoppingBag } from 'lucide-react';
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

const FLAGSHIP = FRAGRANCES[1]; // Aura Noir / Oud Impérial signature extrait
const flacon50 = FLAGSHIP.variants[1]; // 50ml Flacon

const CHAPTERS = [
  { id: 1, code: '01', label: 'Splash', progress: 0.02 },
  { id: 2, code: '02', label: 'Sunbeam', progress: 0.34 },
  { id: 3, code: '03', label: 'Profile', progress: 0.62 },
  { id: 4, code: '04', label: 'Ripples', progress: 0.94 },
] as const;

const SCENT_STRATA = [
  { key: 'top', tier: 'TOP', notes: 'Bergamot & Saffron' },
  { key: 'heart', tier: 'HEART', notes: 'Damascus Rose & Aged Oud' },
  { key: 'base', tier: 'BASE', notes: 'Patchouli, Labdanum & Amber' },
] as const;

export function CinematicBottleScroll({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const openingOverlayRef = useRef<HTMLDivElement | null>(null);
  const leftOverlayRef = useRef<HTMLDivElement | null>(null);
  const rightOverlayRef = useRef<HTMLDivElement | null>(null);

  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [activeTier, setActiveTier] = useState<string | null>(null);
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
      {/* Full-Screen 174-Frame Video Stage with Transparent Scroll-Choreographed Interactive Overlays */}
      <section
        ref={stageRef}
        aria-label="Aura Noir bottle scroll film"
        className={`relative w-full bg-[#0e0b10] ${
          isStaticMode ? 'h-[100dvh]' : 'h-[360vh]'
        }`}
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#0e0b10]">
          {/* Stage-1 Frame Preloader Hairline */}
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

          {/* Full-Bleed Animation Layer (zero black perimeter vignette) */}
          <ScrollVideoCanvas
            stageRef={stageRef}
            openingOverlayRef={openingOverlayRef}
            leftOverlayRef={leftOverlayRef}
            rightOverlayRef={rightOverlayRef}
            reducedMotion={isStaticMode}
            onChapterChange={setActiveChapter}
            onLoadProgress={(loaded, total, ready) =>
              setLoadState({ loaded, total, ready })
            }
          />

          {/* Subtle Transparent Loader Status Pill */}
          {!loadState.ready && !isStaticMode && (
            <div className="pointer-events-none absolute bottom-5 left-5 z-20 rounded-full border border-white/20 bg-black/25 px-3 py-1 backdrop-blur-md">
              <span className="font-mono-index text-[10px] uppercase tracking-[0.18em] text-[#e5cfac]">
                Buffering Film · {unlockPercent}%
              </span>
            </div>
          )}

          {/* DESKTOP LAYER 1: Transparent Opening Title Lockup */}
          {!isStaticMode && (
            <div
              ref={openingOverlayRef}
              className="pointer-events-none absolute inset-x-0 bottom-[13%] z-20 hidden flex-col items-center bg-transparent text-center [text-shadow:0_2px_18px_rgba(0,0,0,0.75)] md:flex"
            >
              <p className="font-mono-index text-[11px] uppercase tracking-[0.38em] text-white/85">
                The New Fragrance
              </p>
              <h1 className="font-serif-display mt-1 text-5xl font-medium tracking-[0.06em] text-white lg:text-6xl">
                AURA NOIR
              </h1>
              <p className="mt-1 text-xs uppercase tracking-[0.34em] text-[#f0d8ab]">
                Eau de Parfum
              </p>
              <button
                type="button"
                onClick={() => jumpToChapter(0.62)}
                className="pointer-events-auto mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/90 backdrop-blur-sm transition-colors hover:border-[#e5cfac]/70 hover:bg-white/[0.12] hover:text-[#f4dfb0]"
              >
                <span>Scroll to Unveil</span>
                <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
              </button>
            </div>
          )}

          {/* DESKTOP LAYER 2: Transparent Left Story & Interactive ORDER NOW CTA */}
          <div
            ref={isStaticMode ? undefined : leftOverlayRef}
            className={`absolute top-1/2 left-[4%] z-20 hidden w-[320px] -translate-y-1/2 bg-transparent [text-shadow:0_2px_16px_rgba(0,0,0,0.72)] lg:left-[6%] lg:w-[360px] md:block ${
              isStaticMode ? 'opacity-100' : ''
            }`}
          >
            <h2 className="font-serif-display text-4xl leading-none font-medium tracking-[0.04em] text-white lg:text-5xl">
              AURA NOIR -
            </h2>
            <p className="mt-1.5 text-lg font-normal tracking-[0.18em] text-[#ead2a8] lg:text-xl">
              - EAU DE PARFUM
            </p>

            <div className="my-5 flex items-center">
              <span className="h-px w-36 bg-white/50" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#e5cfac] shadow-[0_0_8px_rgba(229,207,172,0.85)]" />
            </div>

            <p className="text-sm font-medium uppercase tracking-[0.2em] text-white">
              Discover Your Signature
            </p>
            <p className="mt-2 text-xs leading-relaxed text-white/80 lg:text-sm">
              Notes of Bergamot, Damascus Rose, Aged Oud, and Warm Amber ·{' '}
              <span className="text-[#f0d8ab]">{FLAGSHIP.name}</span>
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleReserve50}
                className="group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#f0dbb4] via-[#d7b57c] to-[#c9a365] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#17120c] shadow-[0_10px_30px_rgba(215,181,124,0.3)] [text-shadow:none] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_14px_38px_rgba(215,181,124,0.45)] active:scale-[0.98]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Order Now | {formatINR(flacon50.price)}</span>
              </button>
            </div>
          </div>

          {/* DESKTOP LAYER 3: Transparent Right Scent Profile Pyramid & Interactive EXPLORE THE NOTES Button */}
          <div
            ref={isStaticMode ? undefined : rightOverlayRef}
            className={`absolute top-1/2 right-[5%] z-20 hidden w-[290px] -translate-y-1/2 flex-col items-center bg-transparent text-center [text-shadow:0_2px_16px_rgba(0,0,0,0.72)] lg:right-[6%] lg:w-[330px] md:flex ${
              isStaticMode ? 'opacity-100' : ''
            }`}
          >
            <h3 className="font-serif-display text-2xl font-medium tracking-[0.14em] text-white lg:text-[26px]">
              SCENT PROFILE
            </h3>

            {/* Translucent Interactive Olfactory Pyramid */}
            <div className="relative mt-5 flex w-full flex-col items-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 300 220"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon
                  points="150,4 294,214 6,214"
                  fill="rgba(255,255,255,0.03)"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                />
                <line x1="94" y1="84" x2="206" y2="84" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                <line x1="48" y1="150" x2="252" y2="150" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
              </svg>

              <div className="relative z-10 flex w-full flex-col">
                {SCENT_STRATA.map((s) => {
                  const isHighlighted = activeTier === s.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onMouseEnter={() => setActiveTier(s.key)}
                      onMouseLeave={() => setActiveTier(null)}
                      onClick={() => openPerfumeModal(FLAGSHIP.id)}
                      className="flex h-[70px] w-full cursor-pointer flex-col items-center justify-center bg-transparent px-3 transition-transform duration-200 hover:scale-[1.03] focus:outline-none"
                    >
                      <span
                        className={`font-mono-index text-[10px] font-semibold uppercase tracking-[0.22em] transition-colors ${
                          isHighlighted ? 'text-[#f4dfb0]' : 'text-[#dcc08e]'
                        }`}
                      >
                        {s.tier}
                      </span>
                      <span
                        className={`mt-1 text-xs transition-colors ${
                          isHighlighted ? 'text-white' : 'text-white/90'
                        }`}
                      >
                        {s.notes}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openPerfumeModal(FLAGSHIP.id)}
              className="mt-6 cursor-pointer rounded-full border border-white/45 bg-white/[0.04] px-7 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-all duration-300 hover:border-[#e5cfac] hover:bg-[#e5cfac]/15 hover:text-[#f4dfb0] active:scale-[0.98]"
            >
              Explore The Notes
            </button>
          </div>

          {/* Desktop Right-Edge Subtle Chapter Rail */}
          {!isStaticMode && (
            <nav
              aria-label="Film chapters"
              className="absolute top-1/2 right-3 z-20 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex"
            >
              {CHAPTERS.map((ch) => {
                const isActive = ch.id === activeChapter;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.progress)}
                    className="group flex cursor-pointer items-center gap-2 bg-transparent focus:outline-none"
                    aria-label={`Jump to chapter ${ch.code}: ${ch.label}`}
                  >
                    <span
                      className={`font-mono-index text-[9px] uppercase tracking-[0.18em] transition-opacity ${
                        isActive
                          ? 'text-[#f0d8ab] opacity-90'
                          : 'text-white/45 opacity-0 group-hover:opacity-90'
                      }`}
                    >
                      {ch.code} · {ch.label}
                    </span>
                    <span
                      className={`block rounded-full transition-all ${
                        isActive
                          ? 'h-5 w-1.5 bg-[#e5cfac] shadow-[0_0_10px_rgba(229,207,172,0.55)]'
                          : 'h-2 w-1.5 bg-white/35 group-hover:bg-white/70'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          )}

          {/* Mobile Translucent Responsive Overlay (no heavy opaque black card) */}
          <div className="pointer-events-none absolute right-0 bottom-20 left-0 z-20 px-4 md:hidden">
            <div className="pointer-events-auto rounded-2xl border border-white/15 bg-black/30 p-3.5 shadow-xl backdrop-blur-md [text-shadow:0_1px_10px_rgba(0,0,0,0.75)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-index text-[10px] uppercase tracking-[0.18em] text-[#e5cfac]">
                  {activeMeta.code} · {activeMeta.label}
                </span>
                <span className="text-xs font-semibold text-[#f0d8ab]">
                  {flacon50.volume} · {formatINR(flacon50.price)}
                </span>
              </div>

              <h1 className="font-serif-display mt-1 text-lg font-semibold text-white">
                Aura Noir · {FLAGSHIP.name}
              </h1>
              <p className="mt-0.5 text-[11px] text-white/80">
                Bergamot & saffron over Damascus rose, aged oud, and warm amber resin.
              </p>

              <div className="mt-2.5 grid grid-cols-2 gap-2 [text-shadow:none]">
                <button
                  type="button"
                  onClick={handleReserve50}
                  className="cursor-pointer whitespace-nowrap rounded-full bg-gradient-to-r from-[#e5cfac] to-[#c9a875] py-2 text-[11px] font-bold uppercase tracking-wider text-[#17120c]"
                >
                  Order 50ml
                </button>
                <button
                  type="button"
                  onClick={() => openPerfumeModal(FLAGSHIP.id)}
                  className="cursor-pointer whitespace-nowrap rounded-full border border-white/30 bg-white/[0.06] py-2 text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-sm"
                >
                  Explore Notes
                </button>
              </div>

              {!isStaticMode && (
                <div className="mt-3 flex items-center justify-between gap-1 border-t border-white/15 pt-2.5">
                  {CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => jumpToChapter(ch.progress)}
                      className={`flex-1 cursor-pointer rounded-full py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        activeChapter === ch.id
                          ? 'bg-[#e8cda0] text-[#120e09] [text-shadow:none]'
                          : 'text-white/65 hover:text-white'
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
