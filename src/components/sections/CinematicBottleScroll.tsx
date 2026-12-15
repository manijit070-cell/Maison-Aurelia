import { lazy, Suspense, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { ArrowRight, Compass, Droplets, Menu, Package } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import { ScrollVideoCanvas } from '../three/ScrollVideoCanvas'
import { SNAPPY_SPRING } from '../../lib/motionTokens'
import { scrollToY } from '../../lib/lenisScroll'
import { BlurFade } from '../ui/BlurFade'
import { AtelierReveal, SpotlightSurface } from '../ui/MotionPrimitives'

const LazyHeroAtmosphereShaders = lazy(() =>
  import('../three/HeroAtmosphereShaders').then((m) => ({
    default: m.HeroAtmosphereShaders,
  })),
)

const FLAGSHIP = FRAGRANCES[1] // N° 02 Oud Impérial — showcased as AURELIA NOIR

export function CinematicBottleScroll({
  reducedMotion = false,
}: {
  reducedMotion?: boolean
}) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const scrollNumericRef = useRef(0)
  const [activeBeat, setActiveBeat] = useState<0 | 1 | 2>(0)

  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)
  const addToCart = useAtelierStore((s) => s.addToCart)
  const openBag = useAtelierStore((s) => s.openBag)
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal)

  const isCinematic = motionProfile === 'cinematic' && !reducedMotion
  const flacon50 = FLAGSHIP.variants[1]

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.0005,
  })

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (isCinematic) {
      scrollNumericRef.current = latest
      const next: 0 | 1 | 2 = latest < 0.38 ? 0 : latest < 0.72 ? 1 : 2
      setActiveBeat((prev) => (prev === next ? prev : next))
    }
  })

  // HUD Vertical Slider Indicators (visible immediately on load)
  const sliderKnobY = useTransform(smoothProgress, [0, 1], ['8%', '84%'])

  // Stage 1 Centered Splash Intro Title (visible immediately at scroll 0, fades out cleanly by 0.36)
  const stageOneOpacity = useTransform(smoothProgress, [0, 0.24, 0.38], [1, 1, 0])
  const stageOneY = useTransform(smoothProgress, [0, 0.38], [0, -16])

  // Stage 2 -> 3 Right "SCENT PROFILE" Pyramid
  const pyramidOpacity = useTransform(smoothProgress, [0.38, 0.54, 1], [0, 1, 1])
  const pyramidX = useTransform(smoothProgress, [0.38, 0.56], [28, 0])

  // Stage 3 Left "AURELIA NOIR" Acquisition Title + Glowing Pill CTA
  const leftTitleOpacity = useTransform(smoothProgress, [0.7, 0.84, 1], [0, 1, 1])
  const leftTitleX = useTransform(smoothProgress, [0.7, 0.86], [-28, 0])

  const jumpToBeat = (beat: 0 | 1 | 2) => {
    setActiveBeat(beat)
    if (!isCinematic || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const stageTop = window.scrollY + rect.top
    const scrollable = Math.max(stageRef.current.offsetHeight - window.innerHeight, 0)
    const fracs = [0.0, 0.54, 0.88] as const
    scrollToY(stageTop + scrollable * fracs[beat], reducedMotion)
  }

  return (
    <div id="home">
      {/* 3-BEAT DIRECT BOTTLE SCROLL STAGE (No curtain screen on load) */}
      <section
        ref={stageRef}
        aria-label="Aurelia Noir interactive scroll sequence"
        className={`relative bg-[#060508] text-[#f5efe6] ${
          isCinematic ? 'h-[300vh]' : 'h-[calc(100svh-92px)] md:h-[calc(100svh-104px)]'
        }`}
      >
        <div className="sticky top-[92px] h-[calc(100svh-92px)] w-full overflow-hidden bg-[#060508] md:top-[104px] md:h-[calc(100svh-104px)]">
          {/* CRISP 60FPS FULL-RES CANVAS SCRUBBER + LIVE WEBGL SHADER ATMOSPHERE */}
          <ScrollVideoCanvas
            scrollProgressRef={scrollNumericRef}
            activeBeat={activeBeat}
            isCinematic={isCinematic}
            reducedMotion={reducedMotion}
          />
          {!reducedMotion ? (
            <Suspense fallback={null}>
              <LazyHeroAtmosphereShaders
                smoothProgress={smoothProgress}
                activeBeat={activeBeat}
                isCinematic={isCinematic}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          ) : null}

          {/* Subtle Bottom Readability Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[12] bg-gradient-to-t from-[#060508]/65 via-transparent to-[#060508]/20"
          />

          {/* SIDE STUDIO HUD TRACKS (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-6 left-4 z-20 hidden flex-col items-center justify-between md:flex lg:left-6"
          >
            <Menu className="h-3.5 w-3.5 text-white/45" strokeWidth={1.5} />
            <div className="relative flex h-24 flex-col items-center justify-between">
              <span className="h-2 w-[1px] bg-white/30" />
              <div className="relative h-16 w-[1px] bg-white/25">
                <motion.span
                  style={isCinematic ? { top: sliderKnobY } : { top: `${activeBeat * 38}%` }}
                  className="absolute left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border border-white/80 bg-[#060508]"
                >
                  <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8cda0]" />
                </motion.span>
              </div>
              <span className="text-[10px] leading-none text-white/40">−</span>
            </div>
            <Menu className="h-3.5 w-3.5 text-white/45" strokeWidth={1.5} />
          </div>

          {/* Right Vertical Dial + Minimal Stage Dots (Zero text overlap) */}
          <div className="absolute right-3 top-1/2 z-30 hidden -translate-y-1/2 items-center gap-2 md:flex lg:right-4">
            <div className="flex flex-col items-center gap-2">
              {[
                { b: 0 as const, label: 'Splash' },
                { b: 1 as const, label: 'Profile' },
                { b: 2 as const, label: 'Ripples' },
              ].map((item) => (
                <button
                  key={item.b}
                  type="button"
                  title={item.label}
                  aria-label={`Jump to ${item.label}`}
                  onClick={() => jumpToBeat(item.b)}
                  className="cursor-pointer p-0.5"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      activeBeat === item.b
                        ? 'h-4 w-1.5 bg-[#e8cda0] shadow-[0_0_8px_rgba(232,205,160,0.65)]'
                        : 'h-1.5 w-1.5 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="pointer-events-none flex h-24 flex-col items-center justify-between text-white/40">
              <span className="text-[10px] leading-none">+</span>
              <div className="relative h-14 w-[1px] bg-white/25">
                <motion.span
                  style={isCinematic ? { top: sliderKnobY } : { top: `${activeBeat * 38}%` }}
                  className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-white/80 bg-[#060508]"
                >
                  <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
                </motion.span>
              </div>
              <span className="text-[10px] leading-none">−</span>
            </div>
          </div>

          {/* STAGE 1: IMMEDIATE CENTERED BOTTLE INTRO TITLE */}
          <motion.div
            style={
              isCinematic
                ? { opacity: stageOneOpacity, y: stageOneY }
                : { opacity: activeBeat === 0 ? 1 : 0 }
            }
            className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex flex-col items-center px-4 text-center md:bottom-10"
          >
            <p className="font-mono-index text-[9px] uppercase tracking-[0.26em] text-[#e8cda0] sm:text-[11px]">
              The New Fragrance
            </p>
            <h1 className="font-serif-display mt-0.5 text-3xl font-semibold tracking-[0.06em] text-[#f7f2ea] sm:text-4xl lg:text-5xl">
              AURELIA NOIR
            </h1>
            <p className="font-mono-index mt-0.5 text-[9px] uppercase tracking-[0.24em] text-white/80 sm:text-[11px]">
              Extrait de Parfum
            </p>
            <p className="mt-1 text-[11px] text-white/65 sm:text-xs">
              Notes of Dark Oud, Saffron, and Warm Amber
            </p>
          </motion.div>

          {/* STAGE 3: LEFT SIGNATURE ACQUISITION BLOCK (Desktop) */}
          <motion.div
            style={
              isCinematic
                ? { opacity: leftTitleOpacity, x: leftTitleX }
                : { opacity: activeBeat === 2 ? 1 : 0 }
            }
            className={`absolute left-6 top-1/2 z-20 hidden max-w-[290px] -translate-y-1/2 flex-col items-start text-left lg:left-14 lg:flex xl:left-20 ${
              activeBeat === 2 ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <h2 className="font-serif-display whitespace-nowrap text-3xl font-semibold leading-[1.06] tracking-[0.04em] text-[#f7f2ea] xl:text-4xl">
              AURELIA NOIR
            </h2>
            <p className="font-serif-display mt-1 whitespace-nowrap text-base font-normal tracking-[0.18em] text-white/80 xl:text-lg">
              EXTRAIT DE PARFUM
            </p>

            <div className="my-4 flex items-center">
              <span className="h-[1px] w-24 bg-white/40" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#f7f2ea] shadow-[0_0_8px_#fff]" />
            </div>

            <p className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-white/90">
              Discover Your Signature
            </p>
            <p className="mt-1 text-xs text-white/70">
              Notes of Dark Oud, Saffron, and Warm Amber
            </p>

            <motion.button
              type="button"
              onClick={() => {
                addToCart({
                  key: `${FLAGSHIP.id}-${flacon50.id}`,
                  perfumeId: FLAGSHIP.id,
                  name: FLAGSHIP.name,
                  subtitle: FLAGSHIP.subtitle,
                  image: FLAGSHIP.image,
                  variantId: flacon50.id,
                  volume: flacon50.volume,
                  price: flacon50.price,
                })
                openBag()
              }}
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={SNAPPY_SPRING}
              className="mt-5 cursor-pointer rounded-full border border-[#f5e3c2]/50 bg-gradient-to-r from-[#e5cfac] via-[#f2e2c4] to-[#c9a875] px-6 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#17120c] shadow-[0_0_28px_rgba(229,207,172,0.35)]"
            >
              ORDER NOW | {formatINR(flacon50.price)}
            </motion.button>
          </motion.div>

          {/* STAGE 2 -> 3: RIGHT "SCENT PROFILE" EXACT SVG TRIANGLE PYRAMID (Desktop) */}
          <motion.div
            style={
              isCinematic
                ? { opacity: pyramidOpacity, x: pyramidX }
                : { opacity: activeBeat >= 1 ? 1 : 0 }
            }
            className={`absolute right-10 top-1/2 z-20 hidden w-[270px] -translate-y-1/2 flex-col items-center text-center lg:flex xl:right-20 xl:w-[316px] ${
              activeBeat >= 1 ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <h3 className="font-serif-display text-xl font-medium uppercase tracking-[0.16em] text-[#f7f2ea]">
              Scent Profile
            </h3>

            {/* Unified Mathematical SVG Triangle (320x198, all text strictly inside bounds) */}
            <div className="relative mt-4 aspect-[320/198] w-full">
              <svg
                viewBox="0 0 320 198"
                className="h-full w-full drop-shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="pyramidOuterStroke" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(232, 205, 160, 0.35)" />
                    <stop offset="100%" stopColor="rgba(255, 255, 255, 0.12)" />
                  </linearGradient>
                </defs>

                {/* Top Tier: y=2..74 -> width at y=74 is 115.8px (x=102.1..217.9) */}
                <polygon
                  points="160,2 217.9,74 102.1,74"
                  fill="rgba(255, 255, 255, 0.08)"
                />
                {/* Middle Tier: y=74..136 -> width at y=136 is 215.5px (x=52.2..267.8) */}
                <polygon
                  points="102.1,74 217.9,74 267.8,136 52.2,136"
                  fill="rgba(255, 255, 255, 0.055)"
                />
                {/* Base Tier: y=136..196 -> width at y=196 is 312px (x=4..316) */}
                <polygon
                  points="52.2,136 267.8,136 316,196 4,196"
                  fill="rgba(255, 255, 255, 0.035)"
                />

                {/* Outer Crisp Triangle Contour */}
                <polygon
                  points="160,2 316,196 4,196"
                  fill="none"
                  stroke="url(#pyramidOuterStroke)"
                  strokeWidth="0.9"
                />

                {/* Exact Flush Horizontal Tier Dividers */}
                <line
                  x1="102.1"
                  y1="74"
                  x2="217.9"
                  y2="74"
                  stroke="rgba(232, 205, 160, 0.22)"
                  strokeWidth="0.85"
                />
                <line
                  x1="52.2"
                  y1="136"
                  x2="267.8"
                  y2="136"
                  stroke="rgba(232, 205, 160, 0.18)"
                  strokeWidth="0.85"
                />
              </svg>

              {/* Tier Typography Strictly Centered Inside Each Exact Vertical Band */}
              <div className="pointer-events-none absolute inset-0 flex flex-col text-center">
                {/* Top Band: 74 / 198 = 37.37% */}
                <div className="flex h-[37.37%] flex-col items-center justify-end pb-2">
                  <span className="font-mono-index text-[8px] uppercase tracking-[0.18em] text-[#e8cda0]">
                    Top
                  </span>
                  <span className="mt-0.5 text-[9px] font-medium leading-[1.15] text-white/90 xl:text-[9.5px]">
                    Bergamot
                    <br />
                    &amp; Saffron
                  </span>
                </div>

                {/* Middle Band: 62 / 198 = 31.31% */}
                <div className="flex h-[31.31%] flex-col items-center justify-center">
                  <span className="font-mono-index text-[8px] uppercase tracking-[0.18em] text-[#e8cda0]">
                    Heart
                  </span>
                  <span className="mt-0.5 text-[9.5px] font-medium leading-tight text-white/90 xl:text-[10px]">
                    Damascus Rose &amp; Oud
                  </span>
                </div>

                {/* Base Band: 62 / 198 = 31.31% */}
                <div className="flex h-[31.31%] flex-col items-center justify-center">
                  <span className="font-mono-index text-[8px] uppercase tracking-[0.18em] text-[#e8cda0]">
                    Base
                  </span>
                  <span className="mt-0.5 text-[9.5px] font-medium leading-tight text-white/90 xl:text-[10px]">
                    Patchouli, Labdanum &amp; Amber
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openPerfumeModal(FLAGSHIP.id)}
              className="mt-5 cursor-pointer rounded-full border border-white/40 bg-white/[0.04] px-6 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#f7f2ea] backdrop-blur-md transition-colors hover:border-[#e8cda0] hover:bg-[#e8cda0] hover:text-[#120e09]"
            >
              Explore The Notes
            </button>
          </motion.div>

          {/* MOBILE COMPACT STAGE 2/3 PANEL */}
          <motion.div
            style={
              isCinematic
                ? { opacity: pyramidOpacity }
                : { opacity: activeBeat >= 1 ? 1 : 0 }
            }
            className={`absolute inset-x-4 bottom-14 z-20 flex flex-col items-center text-center lg:hidden ${
              activeBeat >= 1 ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#0a080d]/75 px-4 py-3 backdrop-blur-md">
              <p className="font-mono-index text-[9px] uppercase tracking-[0.2em] text-[#e8cda0]">
                Bergamot · Damascus Rose · Aged Oud
              </p>
              <h3 className="font-serif-display mt-0.5 text-xl font-semibold text-[#f7f2ea]">
                AURELIA NOIR — {formatINR(flacon50.price)}
              </h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    addToCart({
                      key: `${FLAGSHIP.id}-${flacon50.id}`,
                      perfumeId: FLAGSHIP.id,
                      name: FLAGSHIP.name,
                      subtitle: FLAGSHIP.subtitle,
                      image: FLAGSHIP.image,
                      variantId: flacon50.id,
                      volume: flacon50.volume,
                      price: flacon50.price,
                    })
                    openBag()
                  }}
                  className="cursor-pointer rounded-full bg-gradient-to-r from-[#e5cfac] to-[#c9a875] py-2 text-[10px] font-bold uppercase tracking-wider text-[#17120c]"
                >
                  Order 50ml
                </button>
                <button
                  type="button"
                  onClick={() => openPerfumeModal(FLAGSHIP.id)}
                  className="cursor-pointer rounded-full border border-white/30 bg-white/5 py-2 text-[10px] font-medium uppercase tracking-wider text-white"
                >
                  Explore Notes
                </button>
              </div>
            </div>
          </motion.div>

          {/* MOBILE / EDITORIAL STAGE PILL SWITCHER */}
          <div
            aria-label="Choose scene stage"
            className={`atelier-nav-bar absolute bottom-2.5 left-1/2 z-30 -translate-x-1/2 items-center gap-1 rounded-full p-1 ${
              isCinematic ? 'flex md:hidden' : 'flex'
            }`}
          >
            {[
              { b: 0 as const, label: 'Splash' },
              { b: 1 as const, label: 'Profile' },
              { b: 2 as const, label: 'Order' },
            ].map((item) => (
              <button
                key={item.b}
                type="button"
                onClick={() => jumpToBeat(item.b)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[9px] font-semibold uppercase tracking-wider transition-colors ${
                  activeBeat === item.b
                    ? 'bg-[#e8cda0] text-[#120e09]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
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
              const Icon = card.icon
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
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
