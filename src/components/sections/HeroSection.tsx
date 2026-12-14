import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, ArrowRight, Droplets, ShieldCheck, Sparkles } from 'lucide-react'
import { LUXURY_EASE, SNAPPY_SPRING } from '../../lib/motionTokens'
import { useAtelierStore } from '../../store/useAtelierStore'

export function HeroSection({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const heroRef = useRef<HTMLElement | null>(null)
  const sealRef = useRef<HTMLDivElement | null>(null)
  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)
  const isCinematic = motionProfile === 'cinematic' && !reducedMotion

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const stageY = useTransform(scrollYProgress, [0, 1], [0, isCinematic ? -56 : 0])
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, isCinematic ? 0.96 : 1])
  const stageOpacity = useTransform(scrollYProgress, [0, 0.85], [1, isCinematic ? 0.28 : 1])
  const vignetteY = useTransform(scrollYProgress, [0, 1], [0, isCinematic ? -36 : 0])

  useEffect(() => {
    if (!isCinematic || !sealRef.current) return
    const anim = animate(sealRef.current, {
      rotate: 360,
      duration: 28000,
      loop: true,
      ease: 'linear',
    })
    return () => {
      anim.revert()
    }
  }, [isCinematic])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative flex w-full items-center overflow-hidden px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:py-16"
    >
      {/* Subtle Ambient Champagne Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-8%] h-[34rem] w-[34rem] rounded-full opacity-55 blur-[130px] sm:h-[46rem] sm:w-[46rem]"
        style={{ background: 'radial-gradient(circle, var(--ma-hero-glow) 0%, transparent 72%)' }}
      />

      <motion.div
        style={{ y: stageY, scale: stageScale, opacity: stageOpacity }}
        className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left: Editorial Haute Parfumerie Copy */}
        <div className="flex flex-col items-start text-left lg:col-span-6">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="font-mono-index inline-flex items-center gap-2.5 rounded-full border border-[var(--ma-border)] bg-[var(--ma-surface)] px-4 py-1.5 text-[10px] uppercase tracking-[0.24em] text-[var(--ma-muted)] backdrop-blur-md sm:text-[11px]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ma-accent)]" />
            Grasse Botanicals · New Delhi Atelier
          </motion.div>

          <motion.h1
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 22, filter: isCinematic ? 'blur(10px)' : 'blur(0px)' }
            }
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.85, delay: 0.08, ease: LUXURY_EASE }}
            className="font-serif-display mt-5 text-3xl font-semibold leading-[1.02] tracking-[-0.02em] text-[var(--ma-text)] sm:text-5xl lg:text-[3.5rem]"
          >
            Sillage That <br />
            <span className="gold-foil-text font-serif-editorial font-normal italic">
              Lingers Like Memory.
            </span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.16, ease: LUXURY_EASE }}
            className="mt-6 max-w-xl text-sm leading-relaxed text-[var(--ma-muted)] sm:text-base sm:leading-7"
          >
            Small-batch Extraits de Parfum macerated for ninety days in darkened crystal. Rare
            Assam agarwood, Kashmiri saffron, and cold-pressed Florentine iris composed for
            unhurried presence.
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.24, ease: LUXURY_EASE }}
            className="mt-8 flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row sm:items-center"
          >
            <motion.button
              type="button"
              onClick={() => setActiveTab('collection')}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={SNAPPY_SPRING}
              className="atelier-btn-gold inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full px-8 text-xs font-bold uppercase tracking-[0.18em]"
            >
              <span>Shop Signature Extraits</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setActiveTab('coffret')}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={SNAPPY_SPRING}
              className="atelier-btn-ghost inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-7 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--ma-accent)]" aria-hidden="true" />
              <span>Curate Discovery Coffret</span>
            </motion.button>
          </motion.div>

          {/* 3-Pillar Craftsmanship Strip (Pink Farm inspired, luxury perfumery adapted) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.34 }}
            className="mt-10 grid w-full max-w-lg grid-cols-3 gap-4 border-t border-[var(--ma-border)] pt-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent)]">
                <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono-index text-[10px] font-semibold uppercase tracking-wider text-[var(--ma-text)]">
                  22% – 32%
                </p>
                <p className="text-[11px] text-[var(--ma-muted)]">Extrait Oil</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono-index text-[10px] font-semibold uppercase tracking-wider text-[var(--ma-text)]">
                  90+ Days
                </p>
                <p className="text-[11px] text-[var(--ma-muted)]">Macerated</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono-index text-[10px] font-semibold uppercase tracking-wider text-[var(--ma-text)]">
                  IFRA Pure
                </p>
                <p className="text-[11px] text-[var(--ma-muted)]">Zero Phthalates</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: Signature Arched Flacon Composition (Compact Balanced Proportions) */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          <div className="relative mx-auto w-full max-w-[270px] sm:max-w-[350px] lg:max-w-[400px]">
            {/* Rotating Circular Atelier Seal behind top-left */}
            <div
              ref={sealRef}
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 -top-8 z-0 h-32 w-32 opacity-40 sm:-left-12 sm:-top-10 sm:h-40 sm:w-40"
            >
              <svg viewBox="0 0 140 140" className="h-full w-full text-[var(--ma-accent)]">
                <defs>
                  <path
                    id="aureliaSealPath"
                    d="M 70, 70 m -52, 0 a 52,52 0 1,1 104,0 a 52,52 0 1,1 -104,0"
                  />
                </defs>
                <circle
                  cx="70"
                  cy="70"
                  r="64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.6"
                  strokeDasharray="3 5"
                />
                <text
                  fill="currentColor"
                  fontSize="8.2"
                  letterSpacing="2.8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  <textPath href="#aureliaSealPath">
                    MAISON AURELIA • EXTRAIT DE PARFUM • BATCH N°01 •
                  </textPath>
                </text>
              </svg>
            </div>

            {/* Main Arched Crystal Flacon Frame */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.12, ease: LUXURY_EASE }}
              className="group relative z-10 aspect-[5/4] w-full overflow-hidden rounded-tl-[2rem] rounded-tr-[6.5rem] rounded-br-[2rem] rounded-bl-[2rem] border border-[var(--ma-border-hover)] bg-[#0b0a0d] shadow-[0_28px_80px_rgba(0,0,0,0.48)]"
            >
              <img
                src="/images/hero-atelier-flacon.jpg"
                alt="Maison Aurelia Safran & Oud Reserve crystal perfume flacon on dark Nero Marquina marble"
                className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/5" />
              <div className="absolute bottom-4 right-5 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[#f6f1e7] backdrop-blur-md">
                N° 01 · Safran &amp; Oud Reserve
              </div>
            </motion.div>

            {/* Secondary Floating Botanical Vignette */}
            <motion.div
              style={{ y: vignetteY }}
              initial={reducedMotion ? false : { opacity: 0, x: -16, y: 18 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.95, delay: 0.25, ease: LUXURY_EASE }}
              className="group absolute -bottom-5 -left-3 z-20 aspect-square w-[36%] overflow-hidden rounded-2xl border border-[var(--ma-border-hover)] bg-[#0b0a0d] shadow-[0_20px_48px_rgba(0,0,0,0.5)] sm:-bottom-7 sm:-left-7 sm:w-[33%] sm:rounded-3xl"
            >
              <img
                src="/images/hero-botanical-vignette.jpg"
                alt="Raw Damascus rose petals, golden ambergris tears, and Mysore sandalwood shavings"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </motion.div>

            {/* Floating Champagne-Gold 4-Point Starlight Twinkle */}
            <motion.div
              aria-hidden="true"
              animate={
                isCinematic
                  ? {
                      scale: [1, 1.24, 0.96, 1.18, 1],
                      opacity: [0.75, 1, 0.65, 0.95, 0.75],
                      rotate: [0, 10, -8, 4, 0],
                    }
                  : undefined
              }
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -right-3 -top-3 z-20"
            >
              <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-[0_0_16px_rgba(212,175,122,0.5)]" fill="none">
                <path
                  d="M20 0 C20 12 28 20 40 20 C28 20 20 28 20 40 C20 28 12 20 0 20 C12 20 20 12 20 0 Z"
                  fill="url(#aureliaStarGrad)"
                />
                <defs>
                  <radialGradient id="aureliaStarGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="45%" stopColor="#F0D8B2" />
                    <stop offset="100%" stopColor="#D4AF7A" />
                  </radialGradient>
                </defs>
              </svg>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Scroll Cue */}
      <button
        type="button"
        onClick={() => scrollTo('craft')}
        aria-label="Scroll to Maison craftsmanship"
        className="font-mono-index absolute bottom-4 left-1/2 hidden -translate-x-1/2 cursor-pointer items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--ma-muted)] transition-colors hover:text-[var(--ma-accent-strong)] lg:inline-flex"
      >
        <span>Scroll to Discover Craftsmanship</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
      </button>
    </section>
  )
}
