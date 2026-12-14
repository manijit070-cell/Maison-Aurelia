import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Gift, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react'
import { FRAGRANCES, formatINR, PROMO_CODES } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import { LUXURY_EASE, SNAPPY_SPRING } from '../../lib/motionTokens'

export function BagDrawer({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const isBagOpen = useAtelierStore((s) => s.isBagOpen)
  const closeBag = useAtelierStore((s) => s.closeBag)
  const openCheckout = useAtelierStore((s) => s.openCheckout)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)
  const cart = useAtelierStore((s) => s.cart)
  const freeSamples = useAtelierStore((s) => s.freeSamples)
  const appliedPromo = useAtelierStore((s) => s.appliedPromo)
  const updateQuantity = useAtelierStore((s) => s.updateQuantity)
  const removeFromCart = useAtelierStore((s) => s.removeFromCart)
  const toggleFreeSample = useAtelierStore((s) => s.toggleFreeSample)
  const applyPromoCode = useAtelierStore((s) => s.applyPromoCode)
  const clearPromoCode = useAtelierStore((s) => s.clearPromoCode)

  const [promoInput, setPromoInput] = useState('')
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; msg: string } | null>(null)

  useEffect(() => {
    if (!isBagOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBag()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isBagOpen, closeBag])

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = appliedPromo
    ? appliedPromo.minSubtotal && subtotal < appliedPromo.minSubtotal
      ? 0
      : appliedPromo.type === 'percent'
        ? Math.round((subtotal * appliedPromo.value) / 100)
        : Math.min(subtotal, appliedPromo.value)
    : 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const shipping = afterDiscount === 0 || afterDiscount >= 4000 ? 0 : 250
  const total = afterDiscount + shipping

  const handleApplyPromo = (codeToTry?: string) => {
    const code = codeToTry ?? promoInput
    const res = applyPromoCode(code, subtotal)
    setPromoFeedback({ ok: res.ok, msg: res.message })
    if (res.ok) setPromoInput('')
  }

  return (
    <AnimatePresence>
      {isBagOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeBag}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag drawer"
          className="fixed inset-0 z-[75] flex justify-end bg-black/75 backdrop-blur-sm"
        >
          <motion.aside
            initial={reducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--ma-border-hover)] bg-[var(--ma-bg)] text-[var(--ma-text)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--ma-border)] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[var(--ma-accent)]" />
                <h2 className="font-serif-display text-2xl font-semibold">Your Atelier Bag</h2>
              </div>
              <button
                type="button"
                onClick={closeBag}
                aria-label="Close bag"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free White-Glove Shipping Progress */}
            <div className="border-b border-[var(--ma-border)] bg-[var(--ma-bg-alt)] px-6 py-3">
              <p className="text-xs text-[var(--ma-muted)]">
                {afterDiscount >= 4000 ? (
                  <span className="font-medium text-[var(--ma-success)]">
                    ✓ Complimentary insured white-glove courier unlocked
                  </span>
                ) : (
                  <>
                    Add{' '}
                    <strong className="text-[var(--ma-accent-strong)]">
                      {formatINR(4000 - afterDiscount)}
                    </strong>{' '}
                    more for complimentary insured shipping
                  </>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ma-border)]">
                <div
                  className="h-full rounded-full bg-[var(--ma-accent-strong)] transition-all duration-500"
                  style={{ width: `${Math.min(100, (afterDiscount / 4000) * 100)}%` }}
                />
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="atelier-scroll-thin flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-full border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent)]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-serif-display mt-4 text-2xl font-semibold">
                    Your atelier bag is quiet.
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--ma-muted)]">
                    Explore our 7 Extraits de Parfum or curate a Discovery Coffret to begin.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeBag()
                      setActiveTab('collection')
                    }}
                    className="atelier-btn-gold mt-6 cursor-pointer rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <>
                  {/* Bag Items */}
                  <div className="space-y-3.5">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="flex gap-3.5 rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-surface)] p-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-serif-display text-lg font-semibold leading-tight">
                                {item.name}
                              </h3>
                              <p className="text-[11px] text-[var(--ma-muted)]">{item.volume}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="cursor-pointer text-[var(--ma-muted)] hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {item.engraving ? (
                            <p className="mt-1 text-[10px] italic text-[var(--ma-accent-strong)]">
                              Note / Engraving: “{item.engraving}”
                            </p>
                          ) : null}

                          {item.coffretSelections?.length ? (
                            <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-[var(--ma-muted)]">
                              {item.coffretSelections.join(' · ')}
                            </p>
                          ) : null}

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ma-border)] px-2 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="grid h-5 w-5 cursor-pointer place-items-center text-[var(--ma-text)]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono-index text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="grid h-5 w-5 cursor-pointer place-items-center text-[var(--ma-text)]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="font-serif-display text-lg font-semibold">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Complimentary 2 x 2ml Sample Vial Selector */}
                  <div className="rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg-alt)] p-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ma-accent-strong)]">
                        <Gift className="h-3.5 w-3.5" />
                        Pick 2 Free 2ml Sample Vials
                      </span>
                      <span className="font-mono-index text-[10px] text-[var(--ma-muted)]">
                        {freeSamples.length}/2 selected
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {FRAGRANCES.map((p) => {
                        const selected = freeSamples.includes(p.id)
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => toggleFreeSample(p.id)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors ${
                              selected
                                ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]'
                                : 'border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                            }`}
                          >
                            {selected ? <Check className="h-2.5 w-2.5" /> : null}
                            <span>{p.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Promo Code Section */}
                  <div className="rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg-alt)] p-4">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Tag className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                      Atelier Invitation Code
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Enter AURELIA10"
                        className="flex-1 rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3 py-2 text-xs uppercase text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="atelier-btn-ghost cursor-pointer rounded-xl px-4 text-xs font-semibold"
                      >
                        Apply
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PROMO_CODES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyPromo(c.code)}
                          className="font-mono-index cursor-pointer rounded-full border border-[var(--ma-border)] px-2.5 py-0.5 text-[10px] text-[var(--ma-muted)] hover:border-[var(--ma-accent)] hover:text-[var(--ma-accent-strong)]"
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                    {promoFeedback ? (
                      <p
                        className={`mt-2 text-[11px] ${
                          promoFeedback.ok ? 'text-[var(--ma-success)]' : 'text-amber-500'
                        }`}
                      >
                        {promoFeedback.msg}
                      </p>
                    ) : null}
                    {appliedPromo ? (
                      <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ma-success)]">
                        <span>Active: {appliedPromo.code}</span>
                        <button
                          type="button"
                          onClick={clearPromoCode}
                          className="cursor-pointer underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : null}
                  </div>
                </>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {cart.length > 0 ? (
              <div className="border-t border-[var(--ma-border)] bg-[var(--ma-bg-alt)] px-6 py-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[var(--ma-muted)]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discount > 0 ? (
                    <div className="flex justify-between text-[var(--ma-success)]">
                      <span>Privilege ({appliedPromo?.code})</span>
                      <span>− {formatINR(discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[var(--ma-muted)]">
                    <span>Insured Courier</span>
                    <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[var(--ma-border)] pt-2">
                    <span className="text-sm font-semibold">Estimated Total</span>
                    <span className="font-serif-display text-2xl font-semibold">
                      {formatINR(total)}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={openCheckout}
                  whileTap={{ scale: 0.98 }}
                  transition={SNAPPY_SPRING}
                  className="atelier-btn-gold mt-4 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full text-xs font-bold uppercase tracking-[0.18em]"
                >
                  Proceed to White-Glove Checkout
                </motion.button>
              </div>
            ) : null}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
