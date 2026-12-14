import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Heart, PenLine, ShoppingBag, Sparkles, Star, X } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import { LUXURY_SPRING, SNAPPY_SPRING } from '../../lib/motionTokens'
import type { Perfume } from '../../types/perfume'

function FlaconModalBody({
  perfume,
  reducedMotion,
}: {
  perfume: Perfume
  reducedMotion: boolean
}) {
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal)
  const addToCart = useAtelierStore((s) => s.addToCart)
  const openBag = useAtelierStore((s) => s.openBag)
  const wishlist = useAtelierStore((s) => s.wishlist)
  const toggleWishlist = useAtelierStore((s) => s.toggleWishlist)

  const [selectedVariantId, setSelectedVariantId] = useState(
    perfume.variants[1]?.id ?? perfume.variants[0].id,
  )
  const [engraving, setEngraving] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openPerfumeModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openPerfumeModal])

  const variant =
    perfume.variants.find((v) => v.id === selectedVariantId) ?? perfume.variants[1] ?? perfume.variants[0]
  const isSaved = wishlist.includes(perfume.id)
  const canEngrave = !variant.volume.includes('10 ml')

  const handleAdd = (openDrawerAfter = false) => {
    const cleanEngraving = canEngrave ? engraving.trim() : ''
    addToCart({
      key: `${perfume.id}-${variant.id}-${cleanEngraving || 'plain'}`,
      perfumeId: perfume.id,
      name: perfume.name,
      subtitle: perfume.subtitle,
      image: perfume.image,
      variantId: variant.id,
      volume: variant.volume,
      price: variant.price,
      engraving: cleanEngraving || undefined,
    })
    openPerfumeModal(null)
    if (openDrawerAfter) openBag()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => openPerfumeModal(null)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="flacon-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
    >
      <motion.div
        initial={
          reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 18, filter: 'blur(6px)' }
        }
        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
        exit={
          reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 18, filter: 'blur(6px)' }
        }
        transition={reducedMotion ? { duration: 0.01 } : LUXURY_SPRING}
        onClick={(e) => e.stopPropagation()}
        className="atelier-surface atelier-scroll-thin relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-3xl lg:grid-cols-[0.95fr_1.05fr] lg:overflow-hidden"
      >
        <button
          type="button"
          onClick={() => openPerfumeModal(null)}
          aria-label="Close bottle inspection modal"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] bg-[var(--ma-bg)]/85 text-[var(--ma-text)] backdrop-blur-md hover:border-[var(--ma-accent)]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Visual Column */}
        <div className="relative min-h-[320px] bg-[#0b0a0d] lg:min-h-[580px]">
          <img src={perfume.image} alt={perfume.name} className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

          {canEngrave && engraving.trim() ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 rounded-full border border-[#d4af7a]/60 bg-black/75 px-5 py-1.5 backdrop-blur-md"
            >
              <span className="font-serif-editorial text-sm italic tracking-[0.2em] text-[#f0d8b2]">
                {engraving.trim()}
              </span>
            </motion.div>
          ) : null}

          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-[#f6f1e7]">
            <span className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[#e8cda0]">
              {perfume.batchCode} · {perfume.macerationDays}d Macerated
            </span>
            <button
              type="button"
              onClick={() => toggleWishlist(perfume.id)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] backdrop-blur-md"
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#d4af7a] text-[#d4af7a]' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* Right Dossier Column */}
        <div className="atelier-scroll-thin flex flex-col justify-between gap-6 p-6 sm:p-8 lg:max-h-[90svh] lg:overflow-y-auto">
          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 pr-10">
                <span className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
                  {perfume.code} · {perfume.family}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ma-text)]">
                  <Star className="h-3.5 w-3.5 fill-[var(--ma-accent)] text-[var(--ma-accent)]" />
                  {perfume.rating.toFixed(2)} ({perfume.reviewCount})
                </span>
              </div>

              <h2
                id="flacon-modal-title"
                className="font-serif-display mt-1.5 text-3xl font-semibold text-[var(--ma-text)] sm:text-4xl"
              >
                {perfume.name}
              </h2>
              <p className="mt-1 text-xs font-medium text-[var(--ma-accent-strong)]">
                {perfume.subtitle} · {perfume.longevityHours}h+ Skin Wear
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ma-muted)]">
                {perfume.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/55 p-4 sm:grid-cols-3">
              <div>
                <p className="font-mono-index text-[9px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                  Top Notes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ma-text)]">
                  {perfume.notes.top.join(' · ')}
                </p>
              </div>
              <div>
                <p className="font-mono-index text-[9px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                  Heart Notes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ma-text)]">
                  {perfume.notes.heart.join(' · ')}
                </p>
              </div>
              <div>
                <p className="font-mono-index text-[9px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                  Base Sillage
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ma-text)]">
                  {perfume.notes.base.join(' · ')}
                </p>
              </div>
            </div>

            <div>
              <p className="font-mono-index mb-2 text-[10px] uppercase tracking-[0.2em] text-[var(--ma-muted)]">
                Select Vessel Volume
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {perfume.variants.map((v) => {
                  const active = v.id === variant.id
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)]'
                          : 'border-[var(--ma-border)] bg-[var(--ma-bg)]/45 hover:border-[var(--ma-border-hover)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--ma-text)]">{v.volume}</span>
                        {active ? <Check className="h-3.5 w-3.5 text-[var(--ma-accent)]" /> : null}
                      </div>
                      <p className="font-serif-display mt-1 text-lg font-semibold text-[var(--ma-text)]">
                        {formatINR(v.price)}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/45 p-4">
              <label className="flex items-center justify-between text-xs font-semibold text-[var(--ma-text)]">
                <span className="inline-flex items-center gap-1.5">
                  <PenLine className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                  Complimentary Diamond-Tip Bottle Engraving
                </span>
                <span className="font-mono-index text-[10px] text-[var(--ma-muted)]">
                  {canEngrave ? '50ml & 100ml' : 'Flacons only'}
                </span>
              </label>
              <input
                type="text"
                maxLength={16}
                disabled={!canEngrave}
                value={engraving}
                onChange={(e) => setEngraving(e.target.value)}
                placeholder={
                  canEngrave
                    ? 'Initials or date (max 16 chars)...'
                    : 'Select 50ml or 100ml for engraving'
                }
                className="mt-2 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2 text-xs text-[var(--ma-text)] outline-none placeholder:text-[var(--ma-muted)]/60 focus:border-[var(--ma-accent)] disabled:opacity-45"
              />
            </div>

            <div className="space-y-2">
              {perfume.reviews.map((rev) => (
                <div
                  key={rev.author}
                  className="rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/35 p-3 text-xs"
                >
                  <p className="italic text-[var(--ma-text)]">“{rev.quote}”</p>
                  <p className="mt-1 text-[10px] text-[var(--ma-muted)]">
                    — {rev.author}, {rev.city}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--ma-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif-display text-3xl font-semibold text-[var(--ma-text)]">
                  {formatINR(variant.price)}
                </span>
                {variant.originalPrice ? (
                  <span className="text-xs text-[var(--ma-muted)] line-through opacity-70">
                    {formatINR(variant.originalPrice)}
                  </span>
                ) : null}
              </div>
              <p className="inline-flex items-center gap-1 text-[11px] text-[var(--ma-accent-strong)]">
                <Sparkles className="h-3 w-3" />2 free 2ml tester vials included
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <motion.button
                type="button"
                onClick={() => handleAdd(false)}
                whileTap={{ scale: 0.97 }}
                transition={SNAPPY_SPRING}
                className="atelier-btn-ghost cursor-pointer rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Add to Bag
              </motion.button>
              <motion.button
                type="button"
                onClick={() => handleAdd(true)}
                whileTap={{ scale: 0.97 }}
                transition={SNAPPY_SPRING}
                className="atelier-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Buy &amp; Open Bag</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function FlaconDetailModal({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const activePerfumeId = useAtelierStore((s) => s.activePerfumeId)
  const perfume = FRAGRANCES.find((p) => p.id === activePerfumeId) ?? null

  return (
    <AnimatePresence>
      {perfume ? <FlaconModalBody key={perfume.id} perfume={perfume} reducedMotion={reducedMotion} /> : null}
    </AnimatePresence>
  )
}
