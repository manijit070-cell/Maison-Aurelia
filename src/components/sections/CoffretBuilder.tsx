import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Minus, Plus, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import {
  AtelierReveal,
  SectionHeading,
  SpotlightSurface,
} from '../ui/MotionPrimitives'
import { LUXURY_SPRING, SNAPPY_SPRING } from '../../lib/motionTokens'

const COFFRET_TIERS = [
  {
    id: 'trio',
    name: 'Trio Discovery Coffret',
    count: 3,
    discountPct: 12,
    badge: 'Save 12%',
    tagline: 'Pick any 3 × 10ml crystal atomizers · Velvet travel box',
  },
  {
    id: 'wardrobe',
    name: 'Grand Maison Wardrobe',
    count: 5,
    discountPct: 18,
    badge: 'Save 18%',
    tagline: 'Pick any 5 × 10ml crystal atomizers · ₹1,000 bottle credit inside',
  },
] as const

export function CoffretBuilder({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const [tierIndex, setTierIndex] = useState<0 | 1>(0)
  const [countsByTier, setCountsByTier] = useState<{
    0: Record<string, number>
    1: Record<string, number>
  }>({
    0: { 'safran-oud-01': 1, 'rose-de-velours': 1 },
    1: { 'safran-oud-01': 1, 'oud-imperial': 1, 'neroli-dor': 1 },
  })
  const [giftNote, setGiftNote] = useState('')

  const addToCart = useAtelierStore((s) => s.addToCart)
  const openBag = useAtelierStore((s) => s.openBag)

  const tier = COFFRET_TIERS[tierIndex]
  const currentCounts = countsByTier[tierIndex]

  const totalSelected = useMemo(
    () => Object.values(currentCounts).reduce((sum, n) => sum + n, 0),
    [currentCounts],
  )
  const remaining = Math.max(0, tier.count - totalSelected)
  const isComplete = totalSelected === tier.count

  const increment = (id: string) => {
    if (totalSelected >= tier.count) return
    setCountsByTier((prev) => ({
      ...prev,
      [tierIndex]: {
        ...prev[tierIndex],
        [id]: (prev[tierIndex][id] || 0) + 1,
      },
    }))
  }

  const decrement = (id: string) => {
    setCountsByTier((prev) => {
      const next = { ...prev[tierIndex] }
      if (!next[id]) return prev
      if (next[id] <= 1) delete next[id]
      else next[id] -= 1
      return { ...prev, [tierIndex]: next }
    })
  }

  const resetTier = () => {
    setCountsByTier((prev) => ({ ...prev, [tierIndex]: {} }))
  }

  const selectedEntries = useMemo(() => {
    const entries: { id: string; name: string; image: string; unitMrp: number; qty: number }[] = []
    for (const perfume of FRAGRANCES) {
      const qty = currentCounts[perfume.id] || 0
      if (qty > 0) {
        const travelVariant = perfume.variants[0]
        const mrp = travelVariant.originalPrice || travelVariant.price
        entries.push({
          id: perfume.id,
          name: perfume.name,
          image: perfume.image,
          unitMrp: mrp,
          qty,
        })
      }
    }
    return entries
  }, [currentCounts])

  const selectedLabelsFlat = useMemo(
    () =>
      selectedEntries.flatMap((entry) =>
        Array.from({ length: entry.qty }, () => `${entry.name} (10ml)`),
      ),
    [selectedEntries],
  )

  const totalMrp = selectedEntries.reduce((sum, e) => sum + e.unitMrp * e.qty, 0)
  const finalPrice = Math.round(totalMrp * (1 - tier.discountPct / 100))
  const totalSavings = Math.max(0, totalMrp - finalPrice)

  const handleAddCoffret = () => {
    if (!isComplete) return
    const keySuffix = selectedEntries.map((e) => `${e.id}:${e.qty}`).join('|')
    addToCart({
      key: `coffret-${tier.id}-${keySuffix}`,
      perfumeId: `coffret-${tier.id}`,
      name: tier.name,
      subtitle: `${tier.count} × 10ml Crystal Travel Atomizers (${tier.discountPct}% Coffret Privilege)`,
      image: '/images/discovery-coffret.jpg',
      variantId: tier.id,
      volume: `${tier.count} × 10ml Box`,
      price: finalPrice,
      engraving: giftNote.trim() || undefined,
      isCoffret: true,
      coffretSelections: selectedLabelsFlat,
    })
    openBag()
  }

  return (
    <section
      id="coffret-builder"
      className="relative border-y border-[var(--ma-border)] bg-[var(--ma-bg-alt)]/75 px-3 py-10 backdrop-blur-sm sm:px-6 sm:py-14 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Bespoke Discovery Coffret"
          title="Curate your personal"
          accentWord="tasting flight."
          copy="Select 3 or 5 miniature 10ml crystal atomizers to live with before committing to a full decanter."
          align="center"
          reducedMotion={reducedMotion}
        />

        {/* Tier Selector */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8">
          {COFFRET_TIERS.map((item, idx) => {
            const active = tierIndex === idx
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTierIndex(idx as 0 | 1)}
                className={`relative flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:px-5 sm:py-2.5 ${
                  active
                    ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] text-[var(--ma-text)] shadow-lg'
                    : 'border-[var(--ma-border)] bg-[var(--ma-surface)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                }`}
              >
                <span>{item.name}</span>
                <span className="rounded-full bg-[var(--ma-accent-strong)] px-2 py-0.5 text-[10px] font-bold text-[var(--ma-gold-btn-text)]">
                  {item.badge}
                </span>
              </button>
            )
          })}
        </div>

        {/* Main Coffret Builder Stage */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Proper 2-col Mobile & Desktop Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:col-span-7">
            {FRAGRANCES.map((perfume) => {
              const count = currentCounts[perfume.id] || 0
              const travel = perfume.variants[0]
              const mrp = travel.originalPrice || travel.price
              const discountedUnit = Math.round(mrp * (1 - tier.discountPct / 100))

              return (
                <SpotlightSurface
                  key={perfume.id}
                  disabled={reducedMotion}
                  className={`flex flex-col gap-2.5 rounded-2xl p-2.5 transition-all sm:flex-row sm:items-center sm:gap-3.5 sm:p-3 ${
                    count > 0 ? 'border-[var(--ma-accent)]' : ''
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--ma-border)] bg-[#0b0a0d] sm:h-20 sm:w-16 sm:aspect-auto">
                    <img
                      src={perfume.image}
                      alt={perfume.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono-index truncate text-[8px] uppercase tracking-[0.16em] text-[var(--ma-accent)] sm:text-[9px]">
                      {perfume.family}
                    </p>
                    <h3 className="font-serif-display truncate text-sm font-semibold text-[var(--ma-text)] sm:text-base">
                      {perfume.name}
                    </h3>
                    <div className="mt-0.5 flex items-baseline gap-1.5">
                      <span className="text-[11px] font-bold text-[var(--ma-text)] sm:text-xs">
                        {formatINR(discountedUnit)}
                      </span>
                      <span className="text-[10px] text-[var(--ma-muted)] line-through opacity-70">
                        {formatINR(mrp)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      {count > 0 ? (
                        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ma-border-hover)] bg-[var(--ma-bg)] px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => decrement(perfume.id)}
                            aria-label={`Remove one ${perfume.name} from coffret`}
                            className="grid h-6 w-6 cursor-pointer place-items-center rounded-full text-[var(--ma-text)] hover:bg-[var(--ma-accent-soft)]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-mono-index min-w-4 text-center text-xs font-bold text-[var(--ma-accent-strong)]">
                            {count}
                          </span>
                          <button
                            type="button"
                            onClick={() => increment(perfume.id)}
                            disabled={totalSelected >= tier.count}
                            aria-label={`Add another ${perfume.name} to coffret`}
                            className="grid h-6 w-6 cursor-pointer place-items-center rounded-full text-[var(--ma-text)] hover:bg-[var(--ma-accent-soft)] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => increment(perfume.id)}
                          disabled={totalSelected >= tier.count}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ma-border)] bg-[var(--ma-bg)]/80 px-3.5 py-1 text-[11px] font-semibold text-[var(--ma-text)] transition-colors hover:border-[var(--ma-accent)] hover:text-[var(--ma-accent-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Select Vial</span>
                        </button>
                      )}
                    </div>
                  </div>
                </SpotlightSurface>
              )
            })}
          </div>

          {/* Right 5 Cols: Velvet Presentation Box Preview & Checkout Trigger */}
          <div className="lg:col-span-5">
            <AtelierReveal reducedMotion={reducedMotion} className="lg:sticky lg:top-28">
              <SpotlightSurface
                disabled={reducedMotion}
                className="overflow-hidden border-[var(--ma-border-hover)] p-5 sm:p-7"
              >
                {/* Coffret Image Header */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--ma-border)] bg-[#0b0a0d]">
                  <img
                    src="/images/discovery-coffret.jpg"
                    alt="Maison Aurelia luxury black velvet discovery coffret with crystal travel vials"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[#f6f1e7]">
                    <div>
                      <p className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[#e8cda0]">
                        {tier.name}
                      </p>
                      <p className="text-xs text-white/80">{tier.tagline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={resetTier}
                      title="Clear selections"
                      className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/50 text-white/80 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Indicator */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ma-text)]">
                      Coffret Slots Filled:{' '}
                      <strong className="text-[var(--ma-accent-strong)]">
                        {totalSelected} / {tier.count}
                      </strong>
                    </span>
                    <span className="text-[var(--ma-muted)]">
                      {remaining > 0 ? `Pick ${remaining} more` : 'Ready to seal'}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--ma-border)] p-0.5">
                    <motion.div
                      animate={{ width: `${Math.min(100, (totalSelected / tier.count) * 100)}%` }}
                      transition={reducedMotion ? { duration: 0 } : LUXURY_SPRING}
                      className="h-full rounded-full bg-gradient-to-r from-[var(--ma-accent)] to-[var(--ma-accent-strong)]"
                    />
                  </div>
                </div>

                {/* Visual Vial Slot Array */}
                <div className="mt-5 grid grid-cols-5 gap-2">
                  {Array.from({ length: tier.count }).map((_, slotIdx) => {
                    const label = selectedLabelsFlat[slotIdx]
                    return (
                      <div
                        key={slotIdx}
                        className={`flex min-h-16 flex-col items-center justify-center rounded-xl border p-1.5 text-center transition-all ${
                          label
                            ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)]'
                            : 'border-dashed border-[var(--ma-border)] bg-[var(--ma-bg)]/40'
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          {label ? (
                            <motion.div
                              key={label}
                              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                              className="flex flex-col items-center gap-1"
                            >
                              <Check className="h-3.5 w-3.5 text-[var(--ma-accent-strong)]" />
                              <span className="line-clamp-2 text-[9px] font-semibold leading-tight text-[var(--ma-text)]">
                                {label.replace(' (10ml)', '')}
                              </span>
                            </motion.div>
                          ) : (
                            <span className="font-mono-index text-[9px] text-[var(--ma-muted)]">
                              0{slotIdx + 1}
                            </span>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>

                {/* Optional Gift Ribbon Card Note */}
                <div className="mt-5">
                  <label className="block text-[11px] font-medium text-[var(--ma-muted)]">
                    Complimentary Calligraphy Card Note (optional)
                    <input
                      type="text"
                      maxLength={70}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="e.g. Curated for your evening wardrobe..."
                      className="mt-1.5 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2 text-xs text-[var(--ma-text)] outline-none placeholder:text-[var(--ma-muted)]/60 focus:border-[var(--ma-accent)]"
                    />
                  </label>
                </div>

                {/* Price Breakdown & CTA */}
                <div className="mt-5 space-y-3 border-t border-[var(--ma-border)] pt-4">
                  <div className="flex items-center justify-between text-xs text-[var(--ma-muted)]">
                    <span>Individual Vials Value</span>
                    <span className="line-through">{formatINR(totalMrp)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--ma-success)]">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {tier.discountPct}% Coffret Privilege
                    </span>
                    <span>− {formatINR(totalSavings)}</span>
                  </div>
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-sm font-semibold text-[var(--ma-text)]">Coffret Total</span>
                    <span className="font-serif-display text-3xl font-semibold text-[var(--ma-text)]">
                      {formatINR(finalPrice)}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    onClick={handleAddCoffret}
                    disabled={!isComplete}
                    whileHover={isComplete && !reducedMotion ? { y: -1 } : undefined}
                    whileTap={isComplete && !reducedMotion ? { scale: 0.98 } : undefined}
                    transition={SNAPPY_SPRING}
                    className={`mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-full text-xs font-bold uppercase tracking-[0.16em] transition-all ${
                      isComplete
                        ? 'atelier-btn-gold cursor-pointer'
                        : 'cursor-not-allowed border border-[var(--ma-border)] bg-[var(--ma-surface)] text-[var(--ma-muted)] opacity-60'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isComplete
                        ? 'Add Coffret to Bag'
                        : `Select ${remaining} More Vial${remaining > 1 ? 's' : ''}`}
                    </span>
                  </motion.button>
                </div>
              </SpotlightSurface>
            </AtelierReveal>
          </div>
        </div>
      </div>
    </section>
  )
}
