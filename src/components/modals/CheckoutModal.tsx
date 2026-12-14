import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, CreditCard, Lock, Printer, Sparkles, X } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import type { OrderRecord } from '../../types/perfume'
import { LUXURY_SPRING, SNAPPY_SPRING } from '../../lib/motionTokens'

const PAYMENT_OPTIONS = ['UPI / QR Instant', 'Credit & Debit Card', 'NetBanking', 'Cash on Delivery']

export function CheckoutModal({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const isCheckoutOpen = useAtelierStore((s) => s.isCheckoutOpen)
  const closeCheckout = useAtelierStore((s) => s.closeCheckout)
  const cart = useAtelierStore((s) => s.cart)
  const freeSamples = useAtelierStore((s) => s.freeSamples)
  const appliedPromo = useAtelierStore((s) => s.appliedPromo)
  const recordOrder = useAtelierStore((s) => s.recordOrder)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0])
  const [giftWrap, setGiftWrap] = useState(true)
  const [giftNote, setGiftNote] = useState('')
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null)

  const handleClose = () => {
    setCompletedOrder(null)
    closeCheckout()
  }

  useEffect(() => {
    if (!isCheckoutOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCompletedOrder(null)
        closeCheckout()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isCheckoutOpen, closeCheckout])

  if (!isCheckoutOpen) return null

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = appliedPromo
    ? appliedPromo.minSubtotal && subtotal < appliedPromo.minSubtotal
      ? 0
      : appliedPromo.type === 'percent'
        ? Math.round((subtotal * appliedPromo.value) / 100)
        : Math.min(subtotal, appliedPromo.value)
    : 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const shipping = afterDiscount >= 4000 ? 0 : 250
  const total = afterDiscount + shipping

  const sampleNames = freeSamples.map(
    (id) => FRAGRANCES.find((p) => p.id === id)?.name ?? id,
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const order: OrderRecord = {
      id: `MA-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      paymentMethod,
      items: cart,
      freeSamples: sampleNames,
      subtotal,
      discount,
      shipping,
      total,
      giftWrap,
      giftNote: giftNote.trim() || undefined,
    }
    setCompletedOrder(order)
    recordOrder(order)
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-label="Simulated atelier checkout"
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/82 p-3 backdrop-blur-md sm:p-6"
      >
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
          transition={reducedMotion ? { duration: 0.01 } : LUXURY_SPRING}
          onClick={(e) => e.stopPropagation()}
          className="atelier-surface atelier-scroll-thin relative max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-9"
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]"
          >
            <X className="h-4 w-4" />
          </button>

          {completedOrder ? (
            <div className="mx-auto max-w-2xl py-4 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] text-[var(--ma-success)]">
                <Check className="h-7 w-7" />
              </div>
              <p className="font-mono-index mt-4 text-[11px] uppercase tracking-[0.24em] text-[var(--ma-accent)]">
                Simulated Atelier Receipt · Frontend Preview
              </p>
              <h2 className="font-serif-display mt-2 text-4xl font-semibold">
                Merci, {completedOrder.customerName}.
              </h2>
              <p className="mt-2 text-sm text-[var(--ma-muted)]">
                Order <strong className="text-[var(--ma-text)]">{completedOrder.id}</strong> is
                recorded in your local Atelier history ({completedOrder.createdAt}).
              </p>

              <div className="mt-7 rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/65 p-5 text-left text-xs">
                <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--ma-border)] pb-3">
                  <div>
                    <p className="font-semibold text-[var(--ma-text)]">Delivery Destination</p>
                    <p className="mt-0.5 text-[var(--ma-muted)]">
                      {completedOrder.address}, {completedOrder.city} · {completedOrder.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[var(--ma-text)]">Payment Mode</p>
                    <p className="mt-0.5 text-[var(--ma-muted)]">{completedOrder.paymentMethod}</p>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {completedOrder.items.map((item) => (
                    <div key={item.key} className="flex justify-between">
                      <span>
                        {item.name} ({item.volume}) × {item.quantity}
                      </span>
                      <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  {completedOrder.freeSamples.length > 0 ? (
                    <div className="flex justify-between text-[var(--ma-accent-strong)]">
                      <span>Complimentary 2ml Vials</span>
                      <span>{completedOrder.freeSamples.join(' & ')}</span>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-[var(--ma-border)] pt-3">
                  <span className="text-sm font-semibold">Total Paid</span>
                  <span className="font-serif-display text-2xl font-semibold">
                    {formatINR(completedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="atelier-btn-ghost inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Dossier
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="atelier-btn-gold cursor-pointer rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-wider"
                >
                  Return to Atelier
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <p className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
                    Frontend Checkout Preview (No Real Charge)
                  </p>
                  <h2 className="font-serif-display mt-1 text-3xl font-semibold">
                    White-Glove Dispatch Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <label className="text-xs font-medium text-[var(--ma-muted)]">
                    Full Name
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Singhania"
                      className="mt-1.5 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2.5 text-xs text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                    />
                  </label>
                  <label className="text-xs font-medium text-[var(--ma-muted)]">
                    Email Address
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@atelier.com"
                      className="mt-1.5 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2.5 text-xs text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                    />
                  </label>
                  <label className="text-xs font-medium text-[var(--ma-muted)]">
                    Phone / WhatsApp
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2.5 text-xs text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                    />
                  </label>
                  <label className="text-xs font-medium text-[var(--ma-muted)]">
                    City &amp; PIN
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi — 110001"
                      className="mt-1.5 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2.5 text-xs text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                    />
                  </label>
                </div>

                <label className="block text-xs font-medium text-[var(--ma-muted)]">
                  Street Address &amp; Suite
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Residency, Street, Landmark"
                    className="mt-1.5 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2.5 text-xs text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                  />
                </label>

                <div className="rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/50 p-4">
                  <label className="flex cursor-pointer items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                      Complimentary Satin Ribbon &amp; Wax-Sealed Gift Box
                    </span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="h-4 w-4 accent-[var(--ma-accent)]"
                    />
                  </label>
                  {giftWrap ? (
                    <input
                      type="text"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Optional handwritten note on cotton card..."
                      className="mt-3 w-full rounded-xl border border-[var(--ma-border)] bg-[var(--ma-bg)] px-3.5 py-2 text-xs text-[var(--ma-text)] outline-none focus:border-[var(--ma-accent)]"
                    />
                  ) : null}
                </div>

                <div>
                  <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold">
                    <CreditCard className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                    Select Payment Method
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPaymentMethod(opt)}
                        className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                          paymentMethod === opt
                            ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]'
                            : 'border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Summary Column */}
              <div className="flex flex-col justify-between rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/60 p-5 lg:col-span-5">
                <div>
                  <h3 className="font-serif-display text-2xl font-semibold">Order Summary</h3>
                  <div className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1 text-xs">
                    {cart.map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--ma-text)]">
                            {item.name} × {item.quantity}
                          </p>
                          <p className="text-[10px] text-[var(--ma-muted)]">{item.volume}</p>
                        </div>
                        <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {sampleNames.length > 0 ? (
                    <p className="mt-3 border-t border-[var(--ma-border)] pt-3 text-[11px] text-[var(--ma-accent-strong)]">
                      Free 2ml Vials: {sampleNames.join(', ')}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 space-y-2 border-t border-[var(--ma-border)] pt-4 text-xs">
                  <div className="flex justify-between text-[var(--ma-muted)]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discount > 0 ? (
                    <div className="flex justify-between text-[var(--ma-success)]">
                      <span>Discount</span>
                      <span>− {formatINR(discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[var(--ma-muted)]">
                    <span>Courier</span>
                    <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[var(--ma-border)] pt-2">
                    <span className="text-sm font-semibold">Total</span>
                    <span className="font-serif-display text-3xl font-semibold">
                      {formatINR(total)}
                    </span>
                  </div>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    transition={SNAPPY_SPRING}
                    className="atelier-btn-gold mt-3 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-xs font-bold uppercase tracking-[0.16em]"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Complete Demo Order</span>
                  </motion.button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
