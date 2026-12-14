import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { Flame, Flower2, Sparkles, Wind } from 'lucide-react'
import { OLFACTORY_CHAPTERS } from '../../data/fragrances'
import {
  AtelierReveal,
  SectionHeading,
  SpotlightSurface,
} from '../ui/MotionPrimitives'
import { LUXURY_EASE, SNAPPY_SPRING } from '../../lib/motionTokens'
import { useAtelierStore } from '../../store/useAtelierStore'

const PYRAMID_TIERS = [
  {
    id: 'top',
    label: 'Top Accord · 0–20m',
    headline: 'Volatile Citrus & Saffron Spark',
    icon: Wind,
    notes: [
      { name: 'Kashmiri Saffron', origin: 'Pampore, Kashmir', role: 'Luminous spice lift' },
      { name: 'Calabrian Bergamot', origin: 'Reggio Calabria, Italy', role: 'Cold-pressed radiance' },
      { name: 'Malabar Cardamom', origin: 'Western Ghats, India', role: 'Crisp aromatic warmth' },
    ],
  },
  {
    id: 'heart',
    label: 'Heart Accord · 20m–4h',
    headline: 'Steam-Distilled Florals & Tea',
    icon: Flower2,
    notes: [
      { name: 'Damascus & Kannauj Rose', origin: 'Kannauj, India', role: 'Velvet floral core' },
      { name: 'Florentine Orris Butter', origin: 'Tuscany, Italy', role: '3-year aged silk veil' },
      { name: 'Omani Frankincense', origin: 'Dhofar, Oman', role: 'Cathedral mineral calm' },
    ],
  },
  {
    id: 'base',
    label: 'Base Sillage · 4–14h+',
    headline: 'Aged Agarwood & Molten Resin',
    icon: Flame,
    notes: [
      { name: 'Aged Assam Oud', origin: 'Upper Assam, India', role: 'Deep architectural anchor' },
      { name: 'Mysore Sandalwood', origin: 'Karnataka, India', role: 'Creamy lactonic wood' },
      { name: 'Siam Benzoin & Ambergris', origin: 'Laos & Coastal Reserve', role: 'Golden skin trail' },
    ],
  },
] as const

export function ScrollAtelierShowcase({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([])
  const [activeTier, setActiveTier] = useState<'top' | 'heart' | 'base'>('top')
  const [activeChapter, setActiveChapter] = useState(0)

  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const isCinematic = motionProfile === 'cinematic' && !reducedMotion

  // 21st.dev-style Container Perspective Scroll Animation (original luxury perfumery interpretation)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  })

  const rotateX = useTransform(scrollYProgress, [0, 1], [isCinematic ? 15 : 0, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [isCinematic ? 0.91 : 1, 1])
  const stageY = useTransform(scrollYProgress, [0, 1], [isCinematic ? 40 : 0, 0])

  // Sticky Scroll-Synced Chapter Tracker using IntersectionObserver
  useEffect(() => {
    const elements = chapterRefs.current.filter((el): el is HTMLDivElement => el !== null)
    if (!elements.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter-index'))
            if (!Number.isNaN(idx)) {
              setActiveChapter(idx)
            }
          }
        })
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.1 },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const currentTier = PYRAMID_TIERS.find((t) => t.id === activeTier) ?? PYRAMID_TIERS[0]
  const currentChapter = OLFACTORY_CHAPTERS[activeChapter] ?? OLFACTORY_CHAPTERS[0]

  return (
    <section
      id="olfactory-showcase"
      className="relative overflow-x-clip border-b border-[var(--ma-border)] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Scroll Atelier · 3D Perspective Stage"
          title="Architecture of an"
          accentWord="unhurried trail."
          copy="Watch the olfactory chamber level into focus as you scroll—explore how rare raw botanicals unfold over fourteen hours on warm skin."
          align="center"
          reducedMotion={reducedMotion}
        />

        {/* PART A: 3D Container Scroll Stage */}
        <div ref={containerRef} className="mt-12" style={{ perspective: '1400px' }}>
          <motion.div
            style={{
              rotateX,
              scale,
              y: stageY,
              transformOrigin: 'center bottom',
              willChange: 'transform',
            }}
          >
            <SpotlightSurface
              disabled={reducedMotion}
              className="mx-auto max-w-6xl border-[var(--ma-border-hover)] p-5 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                {/* Left: Interactive Tier Selector & Notes */}
                <div className="flex flex-col gap-6 lg:col-span-7">
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Olfactory pyramid tiers">
                    {PYRAMID_TIERS.map((tier) => {
                      const Icon = tier.icon
                      const isSelected = activeTier === tier.id
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setActiveTier(tier.id)}
                          className={`relative inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                            isSelected
                              ? 'text-[var(--ma-contrast-text)]'
                              : 'border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                          }`}
                        >
                          {isSelected ? (
                            <motion.span
                              layoutId="pyramid-tier-pill"
                              transition={reducedMotion ? { duration: 0 } : SNAPPY_SPRING}
                              className="absolute inset-0 -z-10 rounded-full bg-[var(--ma-accent-strong)]"
                            />
                          ) : null}
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tier.label}</span>
                        </button>
                      )
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentTier.id}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, filter: 'blur(4px)' }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="space-y-5"
                    >
                      <div>
                        <p className="font-mono-index text-[11px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
                          Molecular Evaporation Stage
                        </p>
                        <h3 className="font-serif-display mt-1.5 text-2xl font-semibold text-[var(--ma-text)] sm:text-3xl">
                          {currentTier.headline}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {currentTier.notes.map((note, idx) => (
                          <motion.div
                            key={note.name}
                            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: idx * 0.06, ease: LUXURY_EASE }}
                            className="rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg-alt)]/75 p-4"
                          >
                            <p className="font-mono-index text-[9px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                              {note.origin}
                            </p>
                            <p className="mt-1.5 text-sm font-semibold text-[var(--ma-text)]">{note.name}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--ma-muted)]">{note.role}</p>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Right: Editorial Visual Chamber */}
                <div className="lg:col-span-5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--ma-border)] bg-[#0b0a0d]">
                    <img
                      src="/images/hero-botanical-vignette.jpg"
                      alt="Botanical extracts, ambergris resin tears, and brass pipette inside the Maison Aurelia atelier"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-[#f6f1e7]">
                      <div>
                        <p className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[#e8cda0]">
                          Cold Extraction · Batch N°01
                        </p>
                        <p className="font-serif-display text-lg font-medium">
                          90-Day Dark Glass Maceration
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] font-medium backdrop-blur-md">
                        <Sparkles className="h-3 w-3 text-[#e8cda0]" />
                        32% Extrait
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightSurface>
          </motion.div>
        </div>

        {/* PART B: Sticky Scroll-Synced Scent Chapters (21st.dev scroll choreography) */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Specimen Window */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm lg:sticky lg:top-24 lg:max-w-none">
              <AtelierReveal reducedMotion={reducedMotion}>
                <div className="atelier-surface overflow-hidden rounded-3xl p-3.5 sm:p-4">
                  <div className="mb-4 flex items-center justify-between border-b border-[var(--ma-border)] pb-3">
                    <span className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
                      Chapter {currentChapter.step} / 03
                    </span>
                    <div className="flex gap-1.5">
                      {OLFACTORY_CHAPTERS.map((ch, idx) => (
                        <button
                          key={ch.step}
                          type="button"
                          aria-label={`Jump to ${ch.title}`}
                          onClick={() =>
                            chapterRefs.current[idx]?.scrollIntoView({
                              behavior: reducedMotion ? 'auto' : 'smooth',
                              block: 'center',
                            })
                          }
                          className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                            activeChapter === idx
                              ? 'w-7 bg-[var(--ma-accent-strong)]'
                              : 'w-2 bg-[var(--ma-border-hover)]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#0b0a0d]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentChapter.image}
                        src={currentChapter.image}
                        alt={currentChapter.title}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.45, ease: LUXURY_EASE }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-[#f6f1e7]">
                      <p className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[#e8cda0]">
                        {currentChapter.metricLabel}
                      </p>
                      <p className="font-serif-display mt-1 text-2xl font-semibold">
                        {currentChapter.metricValue}
                      </p>
                    </div>
                  </div>
                </div>
              </AtelierReveal>
            </div>
          </div>

          {/* Right Scrolling Olfactory Chapters */}
          <div className="flex flex-col gap-6 lg:col-span-7 lg:py-8">
            {OLFACTORY_CHAPTERS.map((chapter, index) => {
              const isActive = activeChapter === index
              return (
                <div
                  key={chapter.step}
                  ref={(el) => {
                    chapterRefs.current[index] = el
                  }}
                  data-chapter-index={index}
                  onClick={() => setActiveChapter(index)}
                  className="cursor-pointer"
                >
                  <SpotlightSurface
                    disabled={reducedMotion}
                    className={`p-6 transition-all duration-500 sm:p-9 ${
                      isActive
                        ? 'border-[var(--ma-border-hover)] opacity-100'
                        : 'opacity-65 hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono-index rounded-full border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--ma-accent-strong)]">
                        {chapter.phase}
                      </span>
                      <span className="font-serif-display text-3xl font-semibold text-[var(--ma-accent)] opacity-60">
                        {chapter.step}
                      </span>
                    </div>

                    <h3 className="font-serif-display mt-5 text-2xl font-semibold text-[var(--ma-text)] sm:text-4xl">
                      {chapter.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--ma-muted)] sm:text-base sm:leading-7">
                      {chapter.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--ma-border)] pt-5">
                      {chapter.botanicals.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-[var(--ma-border)] bg-[var(--ma-bg-alt)] px-3.5 py-1 text-xs font-medium text-[var(--ma-text)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </SpotlightSurface>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
