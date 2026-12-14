import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ReceiptText, Search, X } from 'lucide-react'
import { FRAGRANCES, formatINR } from '../../data/fragrances'
import { useAtelierStore } from '../../store/useAtelierStore'
import { LUXURY_SPRING } from '../../lib/motionTokens'

const SUGGESTED_NOTES = ['Saffron', 'Oud', 'Damascus Rose', 'Bergamot', 'Sandalwood', 'Vanilla']

export function SearchAndOrdersModals({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const isSearchOpen = useAtelierStore((s) => s.isSearchOpen)
  const closeSearch = useAtelierStore((s) => s.closeSearch)
  const isOrdersOpen = useAtelierStore((s) => s.isOrdersOpen)
  const closeOrders = useAtelierStore((s) => s.closeOrders)
  const orders = useAtelierStore((s) => s.orders)
  const openPerfumeModal = useAtelierStore((s) => s.openPerfumeModal)

  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!isSearchOpen && !isOrdersOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSearch()
        closeOrders()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isSearchOpen, isOrdersOpen, closeSearch, closeOrders])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return FRAGRANCES
    return FRAGRANCES.filter((p) => {
      const hay = [
        p.name,
        p.family,
        p.tagline,
        ...p.notes.top,
        ...p.notes.heart,
        ...p.notes.base,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [query])

  return (
    <>
      {/* Instant Olfactory Search Modal */}
      <AnimatePresence>
        {isSearchOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            role="dialog"
            aria-modal="true"
            aria-label="Search fragrances and notes"
            className="fixed inset-0 z-[75] flex items-start justify-center bg-black/80 p-4 pt-16 backdrop-blur-md sm:pt-24"
          >
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.97 }}
              transition={reducedMotion ? { duration: 0.01 } : LUXURY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="atelier-surface w-full max-w-2xl overflow-hidden rounded-3xl p-5 sm:p-6"
            >
              <div className="flex items-center gap-3 border-b border-[var(--ma-border)] pb-3">
                <Search className="h-4 w-4 text-[var(--ma-accent)]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by perfume, accord, or raw botanical (e.g. saffron, rose, oud)..."
                  className="flex-1 bg-transparent text-sm text-[var(--ma-text)] outline-none placeholder:text-[var(--ma-muted)]/70"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[var(--ma-muted)] hover:text-[var(--ma-text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {SUGGESTED_NOTES.map((note) => (
                  <button
                    key={note}
                    type="button"
                    onClick={() => setQuery(note)}
                    className="cursor-pointer rounded-full border border-[var(--ma-border)] px-3 py-1 text-[10px] font-medium text-[var(--ma-muted)] hover:border-[var(--ma-accent)] hover:text-[var(--ma-accent-strong)]"
                  >
                    {note}
                  </button>
                ))}
              </div>

              <div className="atelier-scroll-thin mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                {matches.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--ma-muted)]">
                    No creations matched “{query}”. Try Oud, Rose, Saffron, or Bergamot.
                  </p>
                ) : (
                  matches.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        closeSearch()
                        openPerfumeModal(p.id)
                      }}
                      className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/55 p-2.5 text-left transition-colors hover:border-[var(--ma-accent)]"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-14 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-serif-display text-lg font-semibold text-[var(--ma-text)]">
                          {p.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--ma-muted)]">
                          {p.family} · {[...p.notes.top, ...p.notes.heart].slice(0, 3).join(', ')}
                        </p>
                      </div>
                      <span className="font-serif-display text-base font-semibold text-[var(--ma-accent-strong)]">
                        {formatINR(p.variants[1].price)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[var(--ma-muted)]" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Saved Simulated Order Receipts Modal */}
      <AnimatePresence>
        {isOrdersOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOrders}
            role="dialog"
            aria-modal="true"
            aria-label="Recent atelier orders"
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
              transition={reducedMotion ? { duration: 0.01 } : LUXURY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="atelier-surface atelier-scroll-thin max-h-[85svh] w-full max-w-xl overflow-y-auto rounded-3xl p-6"
            >
              <div className="flex items-center justify-between border-b border-[var(--ma-border)] pb-3">
                <div className="flex items-center gap-2">
                  <ReceiptText className="h-4 w-4 text-[var(--ma-accent)]" />
                  <h2 className="font-serif-display text-2xl font-semibold">Recent Orders</h2>
                </div>
                <button
                  type="button"
                  onClick={closeOrders}
                  aria-label="Close orders dialog"
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] text-[var(--ma-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-bg)]/55 p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-index font-bold text-[var(--ma-accent-strong)]">
                        {order.id}
                      </span>
                      <span className="text-[var(--ma-muted)]">{order.createdAt}</span>
                    </div>
                    <p className="mt-1.5 text-[var(--ma-text)]">
                      {order.items.map((i) => `${i.name} (${i.volume}) × ${i.quantity}`).join(', ')}
                    </p>
                    <div className="mt-2 flex items-center justify-between border-t border-[var(--ma-border)] pt-2">
                      <span className="text-[var(--ma-muted)]">{order.paymentMethod}</span>
                      <span className="font-serif-display text-lg font-semibold">
                        {formatINR(order.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
