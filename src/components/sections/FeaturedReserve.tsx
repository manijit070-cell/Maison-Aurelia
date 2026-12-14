import { useState } from 'react'
import { motion } from 'motion/react'
import { Award, Check, Eye, ShoppingBag, Sparkles } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import {
  AtelierReveal,
  SpotlightSurface,
} from '../ui/MotionPrimitives'
import { LUXURY_EASE, SNAPPY_SPRING } from '../../lib/motionTokens'

export function FeaturedReserve({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const flagship = FRAGRANCES[0]
  const [selectedVariantId, setSelectedVariantId] = useState(flagship.variants[1].id)
  const addToCart = useAtelierStore((s) => s.addToCart)
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal)

  const variant =
    flagship.variants.find((v) => v.id === selectedVariantId) ?? flagship.variants[1]

  const meters = [
    { label: 'Concentration (Extrait)', value: `${flagship.concentrationPct}%`, pct: 92 },
    { label: 'Skin Longevity', value: `${flagship.longevityHours}+ Hours`, pct: 94 },
    { label: 'Sillage Architecture', value: `${flagship.sillageScore}/100`, pct: flagship.sillageScore },
  ]

  return (
    <section className="relative px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <AtelierReveal reducedMotion={reducedMotion}>
          <SpotlightSurface
            disabled={reducedMotion}
            className="overflow-hidden border-[var(--ma-border-hover)] p-5 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
              {/* Left Visual Column */}
              <div className="lg:col-span-5">
                <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--ma-border)] bg-[#0b0a0d] shadow-2xl">
                  <img
                    src={flagship.image}
                    alt={`${flagship.name} flagship crystal decanter`}
                    className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />

                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#e8cda0] backdrop-blur-md">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    Signature Reserve
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#f6f1e7]">
                    <span className="font-mono-index text-[9px] uppercase tracking-[0.18em] text-[#e8cda0]">
                      {flagship.batchCode}
                    </span>
                    <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 text-[10px] backdrop-blur-md">
                      {flagship.macerationDays}d Macerated
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Reserve Story & Controls */}
              <div className="flex flex-col justify-between gap-5 lg:col-span-7">
                <div>
                  <p className="font-mono-index inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Private Vault Edition · {flagship.code}
                  </p>
                  <h2 className="font-serif-display mt-1.5 text-2xl font-semibold leading-tight text-[var(--ma-text)] sm:text-4xl">
                    {flagship.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ma-muted)] sm:text-sm">
                    {flagship.description}
                  </p>

                  {/* Animated Olfactory Performance Bars */}
                  <div className="mt-6 space-y-3.5 border-y border-[var(--ma-border)] py-5">
                    {meters.map((meter, idx) => (
                      <div key={meter.label}>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--ma-text)]">{meter.label}</span>
                          <span className="font-mono-index text-[11px] text-[var(--ma-accent-strong)]">
                            {meter.value}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--ma-border)]">
                          <motion.div
                            initial={reducedMotion ? { width: `${meter.pct}%` } : { width: 0 }}
                            whileInView={{ width: `${meter.pct}%` }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{
                              duration: 0.9,
                              delay: idx * 0.12,
                              ease: LUXURY_EASE,
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-[var(--ma-accent)] to-[var(--ma-accent-strong)]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Size & Action Controls */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {flagship.variants.map((v) => {
                      const active = v.id === variant.id
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                            active
                              ? 'border border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]'
                              : 'border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                          }`}
                        >
                          {active ? <Check className="h-3 w-3" /> : null}
                          <span>{v.volume}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-serif-display text-3xl font-semibold text-[var(--ma-text)]">
                          {formatINR(variant.price)}
                        </span>
                        {variant.originalPrice ? (
                          <span className="text-sm text-[var(--ma-muted)] line-through opacity-70">
                            {formatINR(variant.originalPrice)}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-[var(--ma-muted)]">
                        Includes 2 complimentary 2ml tester vials &amp; insured courier
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openPerfumeModal(flagship.id)}
                        className="atelier-btn-ghost inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-semibold"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Engrave &amp; Inspect</span>
                      </button>

                      <motion.button
                        type="button"
                        onClick={() =>
                          addToCart({
                            key: `${flagship.id}-${variant.id}`,
                            perfumeId: flagship.id,
                            name: flagship.name,
                            subtitle: flagship.subtitle,
                            image: flagship.image,
                            variantId: variant.id,
                            volume: variant.volume,
                            price: variant.price,
                          })
                        }
                        whileHover={reducedMotion ? undefined : { y: -1 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                        transition={SNAPPY_SPRING}
                        className="atelier-btn-gold inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-6 text-xs font-bold uppercase tracking-wider"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Acquire Reserve</span>
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightSurface>
        </AtelierReveal>
      </div>
    </section>
  )
}
