import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Compass, Eye, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import {
  AtelierReveal,
  SectionHeading,
  SpotlightSurface,
} from '../ui/MotionPrimitives'
import { LUXURY_EASE, SNAPPY_SPRING } from '../../lib/motionTokens'

const QUESTIONS = [
  {
    id: 'occasion',
    prompt: 'When will this scent accompany you?',
    options: [
      { id: 'evening', label: 'Evening Galas & Velvet Nights', note: 'Deep, luminous warmth' },
      { id: 'daylight', label: 'Sunlit Mornings & Linen Tailoring', note: 'Radiant, crisp breeze' },
      { id: 'studio', label: 'Quiet Studios & Gallery Evenings', note: 'Architectural, meditative' },
    ],
  },
  {
    id: 'accord',
    prompt: 'Which raw natural material draws you closest?',
    options: [
      { id: 'oud-amber', label: 'Aged Agarwood, Saffron & Benzoin', note: 'Resinous richness' },
      { id: 'floral-iris', label: 'Damascus Rose & Florentine Orris', note: 'Silken petal depth' },
      { id: 'wood-citrus', label: 'Mysore Sandalwood & Calabrian Bergamot', note: 'Earthy clarity' },
    ],
  },
  {
    id: 'sillage',
    prompt: 'How do you wish your trail to speak?',
    options: [
      { id: 'commanding', label: 'Unmistakable & Architectural', note: '12–14 hour presence' },
      { id: 'balanced', label: 'Poised & Enveloping', note: 'Graceful arm-length aura' },
      { id: 'intimate', label: 'Close Skin Whisper', note: 'Only for those invited near' },
    ],
  },
] as const

export function ScentConcierge({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})

  const addToCart = useAtelierStore((s) => s.addToCart)
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal)

  const isFinished = Object.keys(answers).length === QUESTIONS.length

  const recommendations = useMemo(() => {
    const scored = FRAGRANCES.map((p) => {
      let score = 70
      if (answers.accord === 'oud-amber' && p.family === 'Oud & Amber') score += 22
      if (answers.accord === 'floral-iris' && p.family === 'Floral & Rose') score += 22
      if (
        answers.accord === 'wood-citrus' &&
        (p.family === 'Wood & Spice' || p.family === 'Citrus & Neroli')
      ) {
        score += 22
      }
      if (answers.sillage === 'commanding' && p.intensity === 'Commanding') score += 8
      if (answers.sillage === 'balanced' && p.intensity === 'Moderate') score += 8
      if (answers.sillage === 'intimate' && p.intensity === 'Intimate') score += 8
      if (answers.occasion === 'daylight' && p.id === 'neroli-dor') score += 7
      if (answers.occasion === 'evening' && p.id === 'safran-oud-01') score += 7
      if (answers.occasion === 'studio' && (p.id === 'santal-nocturne' || p.id === 'iris-de-soie')) {
        score += 7
      }
      return { perfume: p, matchPct: Math.min(99, score) }
    })
    return scored.sort((a, b) => b.matchPct - a.matchPct).slice(0, 2)
  }, [answers])

  const selectAnswer = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
    if (step < QUESTIONS.length - 1) {
      setStep((s) => s + 1)
    }
  }

  const resetConcierge = () => {
    setAnswers({})
    setStep(0)
  }

  const activeQuestion = QUESTIONS[step]

  return (
    <section id="scent-concierge" className="relative px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="Digital Olfactory Concierge"
          title="Three questions to reveal"
          accentWord="your signature."
          copy="Select your mood, raw material, and sillage projection for tailored Maison pairings."
          align="center"
          reducedMotion={reducedMotion}
        />

        <AtelierReveal reducedMotion={reducedMotion} className="mt-7">
          <SpotlightSurface
            disabled={reducedMotion}
            className="border-[var(--ma-border-hover)] p-5 sm:p-8"
          >
            {/* Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ma-border)] pb-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ma-accent-strong)]">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isFinished
                    ? 'Your Bespoke Atelier Pairing'
                    : `Step 0${step + 1} of 0${QUESTIONS.length}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {QUESTIONS.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setStep(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      answers[q.id]
                        ? 'w-8 bg-[var(--ma-accent-strong)]'
                        : idx === step
                          ? 'w-5 bg-[var(--ma-text)]'
                          : 'w-2 bg-[var(--ma-border-hover)]'
                    }`}
                    aria-label={`Jump to question ${idx + 1}`}
                  />
                ))}
                {Object.keys(answers).length > 0 ? (
                  <button
                    type="button"
                    onClick={resetConcierge}
                    className="ml-2 inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--ma-muted)] hover:text-[var(--ma-text)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!isFinished ? (
                <motion.div
                  key={activeQuestion.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                  transition={{ duration: 0.32, ease: LUXURY_EASE }}
                  className="pt-8"
                >
                  <h3 className="font-serif-display text-2xl font-semibold text-[var(--ma-text)] sm:text-3xl">
                    {activeQuestion.prompt}
                  </h3>

                  <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {activeQuestion.options.map((opt) => {
                      const selected = answers[activeQuestion.id] === opt.id
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          onClick={() => selectAnswer(activeQuestion.id, opt.id)}
                          whileHover={reducedMotion ? undefined : { y: -3 }}
                          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                          transition={SNAPPY_SPRING}
                          className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                            selected
                              ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)]'
                              : 'border-[var(--ma-border)] bg-[var(--ma-bg)]/55 hover:border-[var(--ma-border-hover)]'
                          }`}
                        >
                          <div>
                            <p className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                              {opt.note}
                            </p>
                            <p className="mt-2 text-base font-semibold leading-snug text-[var(--ma-text)]">
                              {opt.label}
                            </p>
                          </div>
                          <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ma-muted)] group-hover:text-[var(--ma-accent-strong)]">
                            Select Accord <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="pt-8"
                >
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {recommendations.map(({ perfume, matchPct }) => {
                      const flacon = perfume.variants[1]
                      const sample = perfume.variants[0]
                      return (
                        <div
                          key={perfume.id}
                          className="flex flex-col gap-4 rounded-2xl border border-[var(--ma-border-hover)] bg-[var(--ma-bg)]/70 p-4 sm:flex-row sm:p-5"
                        >
                          <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--ma-border)] sm:h-44 sm:w-32">
                            <img
                              src={perfume.image}
                              alt={perfume.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between">
                            <div>
                              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ma-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ma-accent-strong)]">
                                <Sparkles className="h-3 w-3" />
                                {matchPct}% Olfactory Match
                              </span>
                              <h4 className="font-serif-display mt-2 text-2xl font-semibold text-[var(--ma-text)]">
                                {perfume.name}
                              </h4>
                              <p className="mt-1 text-xs leading-relaxed text-[var(--ma-muted)]">
                                {perfume.tagline}
                              </p>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  addToCart({
                                    key: `${perfume.id}-${sample.id}`,
                                    perfumeId: perfume.id,
                                    name: perfume.name,
                                    subtitle: perfume.subtitle,
                                    image: perfume.image,
                                    variantId: sample.id,
                                    volume: sample.volume,
                                    price: sample.price,
                                  })
                                }
                                className="atelier-btn-ghost cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold"
                              >
                                Try 10ml · {formatINR(sample.price)}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  addToCart({
                                    key: `${perfume.id}-${flacon.id}`,
                                    perfumeId: perfume.id,
                                    name: perfume.name,
                                    subtitle: perfume.subtitle,
                                    image: perfume.image,
                                    variantId: flacon.id,
                                    volume: flacon.volume,
                                    price: flacon.price,
                                  })
                                }
                                className="atelier-btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-bold"
                              >
                                <ShoppingBag className="h-3 w-3" />
                                50ml · {formatINR(flacon.price)}
                              </button>
                              <button
                                type="button"
                                onClick={() => openPerfumeModal(perfume.id)}
                                aria-label={`Inspect ${perfume.name}`}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </SpotlightSurface>
        </AtelierReveal>
      </div>
    </section>
  )
}
