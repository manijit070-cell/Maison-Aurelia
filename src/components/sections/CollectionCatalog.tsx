import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { ArrowUpRight, Eye, Heart, ShoppingBag, Sparkles, Star } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import type { OlfactoryFamily, Perfume } from '../../types/perfume'
import { useAtelierStore } from '../../store/useAtelierStore'
import {
  AtelierReveal,
  SectionHeading,
  SpotlightSurface,
} from '../ui/MotionPrimitives'
import { LUXURY_SPRING, SNAPPY_SPRING } from '../../lib/motionTokens'

const FAMILIES: OlfactoryFamily[] = [
  'All',
  'Oud & Amber',
  'Floral & Rose',
  'Citrus & Neroli',
  'Wood & Spice',
]

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'concentration'

export function CollectionCatalog({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const [selectedFamily, setSelectedFamily] = useState<OlfactoryFamily>('All')
  const [sortBy, setSortBy] = useState<SortMode>('featured')
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({})

  // CodeForge-inspired Cursor-Following Specimen Preview Portal
  const [hoveredPerfume, setHoveredPerfume] = useState<Perfume | null>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothX = useSpring(mouseX, { damping: 28, stiffness: 260, mass: 0.45 })
  const smoothY = useSpring(mouseY, { damping: 28, stiffness: 260, mass: 0.45 })
  const portalActiveRef = useRef(false)

  const wishlist = useAtelierStore((s) => s.wishlist)
  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const toggleWishlist = useAtelierStore((s) => s.toggleWishlist)
  const addToCart = useAtelierStore((s) => s.addToCart)
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal)

  const canHoverPortal =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: fine)').matches) &&
    motionProfile === 'cinematic' &&
    !reducedMotion

  const updatePortalCoords = useCallback(
    (clientX: number, clientY: number, snap = false) => {
      const cardWidth = 280
      const cardHeight = 230
      let x = clientX + 24
      let y = clientY - 30
      if (x + cardWidth > window.innerWidth - 16) x = clientX - cardWidth - 24
      if (y + cardHeight > window.innerHeight - 16) y = window.innerHeight - cardHeight - 16
      x = Math.max(16, x)
      y = Math.max(16, y)

      if (snap) {
        mouseX.jump(x)
        mouseY.jump(y)
        smoothX.jump(x)
        smoothY.jump(y)
      } else {
        mouseX.set(x)
        mouseY.set(y)
      }
    },
    [mouseX, mouseY, smoothX, smoothY],
  )

  useEffect(() => {
    const clearHover = () => {
      if (portalActiveRef.current) {
        portalActiveRef.current = false
        setHoveredPerfume(null)
      }
    }
    window.addEventListener('scroll', clearHover, { passive: true })
    return () => window.removeEventListener('scroll', clearHover)
  }, [])

  const visiblePerfumes = useMemo(() => {
    const filtered =
      selectedFamily === 'All'
        ? FRAGRANCES
        : FRAGRANCES.filter((p) => p.family === selectedFamily)

    const copy = [...filtered]
    if (sortBy === 'price-asc') {
      copy.sort((a, b) => a.variants[1].price - b.variants[1].price)
    } else if (sortBy === 'price-desc') {
      copy.sort((a, b) => b.variants[1].price - a.variants[1].price)
    } else if (sortBy === 'concentration') {
      copy.sort((a, b) => b.concentrationPct - a.concentrationPct)
    }
    return copy
  }, [selectedFamily, sortBy])

  const getActiveVariant = (perfume: Perfume) => {
    const chosenId = selectedSizes[perfume.id]
    return perfume.variants.find((v) => v.id === chosenId) ?? perfume.variants[1] ?? perfume.variants[0]
  }

  return (
    <section
      id="collection"
      className="relative px-3 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Signature Collection"
            title="Seven numbered"
            accentWord="creations."
            copy="Pick your flacon volume directly or click Quick Inspect for diamond-tip engraving."
            reducedMotion={reducedMotion}
          />

          {/* Sort Dropdown */}
          <AtelierReveal reducedMotion={reducedMotion} className="shrink-0">
            <label className="inline-flex items-center gap-2.5 rounded-full border border-[var(--ma-border)] bg-[var(--ma-surface)] px-4 py-2 text-xs text-[var(--ma-muted)] backdrop-blur-md">
              <span className="font-mono-index text-[10px] uppercase tracking-wider">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label="Sort fragrances"
                className="cursor-pointer border-0 bg-transparent text-xs font-semibold text-[var(--ma-text)] outline-none"
              >
                <option value="featured" className="bg-[#121016] text-[#f6f1e7]">
                  Maison Curated
                </option>
                <option value="concentration" className="bg-[#121016] text-[#f6f1e7]">
                  Highest Extrait %
                </option>
                <option value="price-asc" className="bg-[#121016] text-[#f6f1e7]">
                  Price: Low to High
                </option>
                <option value="price-desc" className="bg-[#121016] text-[#f6f1e7]">
                  Price: High to Low
                </option>
              </select>
            </label>
          </AtelierReveal>
        </div>

        {/* Olfactory Family Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter fragrances by olfactory family"
          className="mt-6 flex flex-wrap items-center gap-1.5 border-b border-[var(--ma-border)] pb-4 sm:gap-2"
        >
          {FAMILIES.map((family) => {
            const isSelected = selectedFamily === family
            return (
              <button
                key={family}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedFamily(family)}
                className={`relative cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors sm:px-4 sm:text-xs ${
                  isSelected
                    ? 'text-[var(--ma-contrast-text)]'
                    : 'border border-[var(--ma-border)] text-[var(--ma-muted)] hover:border-[var(--ma-border-hover)] hover:text-[var(--ma-text)]'
                }`}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="collection-family-pill"
                    transition={reducedMotion ? { duration: 0 } : SNAPPY_SPRING}
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--ma-text)]"
                  />
                ) : null}
                {family}
              </button>
            )
          })}
        </div>

        {/* Product Grid: Proper 2-col Mobile + 3/4-col Desktop */}
        <motion.div
          layout
          className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visiblePerfumes.map((perfume, idx) => {
              const variant = getActiveVariant(perfume)
              const isSaved = wishlist.includes(perfume.id)
              const discountPct =
                variant.originalPrice && variant.originalPrice > variant.price
                  ? Math.round((1 - variant.price / variant.originalPrice) * 100)
                  : 0

              return (
                <motion.article
                  key={perfume.id}
                  layout
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.01 }
                      : { ...LUXURY_SPRING, delay: Math.min(idx * 0.04, 0.2) }
                  }
                >
                  <SpotlightSurface disabled={reducedMotion} className="group flex h-full flex-col rounded-2xl sm:rounded-3xl">
                    {/* Bottle Visual Viewport */}
                    <div
                      className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--ma-border)] bg-[#0b0a0d]"
                      onMouseEnter={(e) => {
                        if (!canHoverPortal) return
                        portalActiveRef.current = true
                        updatePortalCoords(e.clientX, e.clientY, true)
                        setHoveredPerfume(perfume)
                      }}
                      onMouseMove={(e) => {
                        if (!canHoverPortal) return
                        updatePortalCoords(e.clientX, e.clientY, false)
                      }}
                      onMouseLeave={() => {
                        portalActiveRef.current = false
                        setHoveredPerfume(null)
                      }}
                    >
                      <img
                        src={perfume.image}
                        alt={`${perfume.name} — ${perfume.subtitle}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

                      {/* Top Badges */}
                      <div className="absolute left-2 right-2 top-2 flex items-start justify-between gap-1 sm:left-3 sm:right-3 sm:top-3">
                        <span className="font-mono-index rounded-full border border-white/15 bg-black/60 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-[#e8cda0] backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[10px]">
                          {perfume.code} · {perfume.concentrationPct}%
                        </span>

                        <div className="flex items-center gap-1">
                          {discountPct > 0 ? (
                            <span className="hidden rounded-full bg-[var(--ma-accent-strong)] px-2 py-0.5 text-[9px] font-bold text-[var(--ma-gold-btn-text)] sm:inline-block">
                              {discountPct}% OFF
                            </span>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => toggleWishlist(perfume.id)}
                            aria-label={isSaved ? `Remove ${perfume.name} from saved` : `Save ${perfume.name}`}
                            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/60 text-[#f6f1e7] backdrop-blur-md transition-colors hover:border-[#d4af7a] sm:h-8 sm:w-8"
                          >
                            <Heart
                              className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                                isSaved ? 'fill-[#d4af7a] text-[#d4af7a]' : ''
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Hover Quick-Inspect Pill */}
                      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 sm:inset-x-3 sm:bottom-3">
                        <span className="hidden rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 text-[9px] uppercase tracking-wider text-white/85 backdrop-blur-md sm:inline-block">
                          {perfume.family}
                        </span>
                        <button
                          type="button"
                          onClick={() => openPerfumeModal(perfume.id)}
                          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md transition-all hover:border-[#d4af7a] hover:bg-[#d4af7a] hover:text-[#070608] sm:px-3"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </div>

                    {/* Product Info Body */}
                    <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono-index truncate text-[9px] uppercase tracking-[0.14em] text-[var(--ma-accent)] sm:text-[10px]">
                            {perfume.concentration}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-[var(--ma-text)] sm:text-xs">
                            <Star className="h-2.5 w-2.5 fill-[var(--ma-accent)] text-[var(--ma-accent)] sm:h-3 sm:w-3" />
                            {perfume.rating.toFixed(1)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openPerfumeModal(perfume.id)}
                          className="mt-1 block cursor-pointer text-left"
                        >
                          <h3 className="font-serif-display text-base font-semibold leading-tight text-[var(--ma-text)] transition-colors group-hover:text-[var(--ma-accent-strong)] sm:text-xl">
                            {perfume.name}
                          </h3>
                        </button>
                        <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-[var(--ma-muted)] sm:block">
                          {perfume.tagline}
                        </p>

                        {/* Note Chips (Desktop/Tablet) */}
                        <div className="mt-2.5 hidden flex-wrap gap-1 sm:flex">
                          {[perfume.notes.top[0], perfume.notes.heart[0]].map((note) => (
                            <span
                              key={note}
                              className="rounded-full border border-[var(--ma-border)] bg-[var(--ma-bg-alt)] px-2 py-0.5 text-[10px] text-[var(--ma-muted)]"
                            >
                              {note}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Variant Picker + Price + CTA */}
                      <div className="mt-3 space-y-2.5 border-t border-[var(--ma-border)] pt-3 sm:mt-4 sm:space-y-3">
                        <div className="grid grid-cols-3 gap-1">
                          {perfume.variants.map((v) => {
                            const active = v.id === variant.id
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() =>
                                  setSelectedSizes((prev) => ({ ...prev, [perfume.id]: v.id }))
                                }
                                className={`cursor-pointer rounded-full px-1 py-1 text-[9px] font-medium transition-all sm:text-[10px] ${
                                  active
                                    ? 'border border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]'
                                    : 'border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                                }`}
                              >
                                {v.volume.replace(' Travel', '').replace(' Flacon', '').replace(' Decanter', '')}
                              </button>
                            )
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-serif-display text-lg font-semibold text-[var(--ma-text)] sm:text-xl">
                                {formatINR(variant.price)}
                              </span>
                              {variant.originalPrice ? (
                                <span className="hidden text-[10px] text-[var(--ma-muted)] line-through opacity-70 sm:inline">
                                  {formatINR(variant.originalPrice)}
                                </span>
                              ) : null}
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            onClick={() =>
                              addToCart({
                                key: `${perfume.id}-${variant.id}`,
                                perfumeId: perfume.id,
                                name: perfume.name,
                                subtitle: perfume.subtitle,
                                image: perfume.image,
                                variantId: variant.id,
                                volume: variant.volume,
                                price: variant.price,
                              })
                            }
                            whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                            whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                            transition={SNAPPY_SPRING}
                            className="atelier-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold sm:px-3.5 sm:py-2 sm:text-xs"
                          >
                            <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                            <span>Add</span>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </SpotlightSurface>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* CodeForge-Inspired Floating Scent Dossier Portal on Hover */}
      {typeof document !== 'undefined'
        ? createPortal(
            <AnimatePresence>
              {hoveredPerfume && canHoverPortal ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  style={{ left: smoothX, top: smoothY }}
                  className="pointer-events-none fixed z-50 w-[275px] overflow-hidden rounded-2xl border border-[var(--ma-border-hover)] bg-[#0b0a0e]/92 p-4 text-[#f6f1e7] shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[#e8cda0]">
                      {hoveredPerfume.batchCode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                      <Sparkles className="h-3 w-3" />
                      {hoveredPerfume.longevityHours}h Wear
                    </span>
                  </div>
                  <p className="font-serif-display mt-2.5 text-xl font-semibold">
                    {hoveredPerfume.name}
                  </p>
                  <div className="mt-2.5 space-y-1.5 text-[11px]">
                    <p className="text-white/75">
                      <span className="text-[#d4af7a]">Top:</span> {hoveredPerfume.notes.top.join(', ')}
                    </p>
                    <p className="text-white/75">
                      <span className="text-[#d4af7a]">Heart:</span> {hoveredPerfume.notes.heart.join(', ')}
                    </p>
                    <p className="text-white/75">
                      <span className="text-[#d4af7a]">Base:</span> {hoveredPerfume.notes.base.join(', ')}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] uppercase tracking-widest text-white/60">
                    <span>Sillage {hoveredPerfume.sillageScore}/100</span>
                    <span className="inline-flex items-center gap-1 text-[#e8cda0]">
                      Inspect <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </section>
  )
}
