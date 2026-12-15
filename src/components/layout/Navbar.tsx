import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { animate } from 'animejs'
import { AnimatePresence, motion } from 'motion/react'
import {
  Heart,
  Menu,
  Palette,
  ReceiptText,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { useAtelierStore } from '../../store/useAtelierStore'
import type { AtelierTabId } from '../../types/perfume'
import { SNAPPY_SPRING, LUXURY_SPRING } from '../../lib/motionTokens'

const NAV_TABS: { label: string; tab: AtelierTabId }[] = [
  { label: 'Home', tab: 'home' },
  { label: 'Collection', tab: 'collection' },
  { label: 'Discovery Coffret', tab: 'coffret' },
  { label: 'Scent Ritual', tab: 'ritual' },
  { label: 'Concierge', tab: 'concierge' },
  { label: 'Maison Story', tab: 'maison' },
]

const THEME_LABELS = {
  nocturne: 'Nocturne',
  ivory: 'Atelier Ivory',
  emerald: 'Royal Oud',
} as const

export function Navbar({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const activeTab = useAtelierStore((s) => s.activeTab)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)
  const cart = useAtelierStore((s) => s.cart)
  const wishlist = useAtelierStore((s) => s.wishlist)
  const orders = useAtelierStore((s) => s.orders)
  const atelierTheme = useAtelierStore((s) => s.atelierTheme)
  const isClientStudioOpen = useAtelierStore((s) => s.isClientStudioOpen)
  const openBag = useAtelierStore((s) => s.openBag)
  const openSearch = useAtelierStore((s) => s.openSearch)
  const openOrders = useAtelierStore((s) => s.openOrders)
  const setClientStudioOpen = useAtelierStore((s) => s.setClientStudioOpen)

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const bagBadgeRef = useRef<HTMLSpanElement | null>(null)
  const prevBagCountRef = useRef(totalBagCount)

  useEffect(() => {
    let ticking = false
    const updateScroll = () => {
      const y = window.scrollY
      setScrolled((prev) => {
        if (!prev && y > 72) return true
        if (prev && y < 24) return false
        return prev
      })
      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll)
        ticking = true
      }
    }

    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (
      !reducedMotion &&
      totalBagCount > prevBagCountRef.current &&
      bagBadgeRef.current
    ) {
      const anim = animate(bagBadgeRef.current, {
        scale: [0.65, 1.25, 1],
        duration: 460,
        ease: 'outBack',
      })
      prevBagCountRef.current = totalBagCount
      return () => {
        anim.revert()
      }
    }
    prevBagCountRef.current = totalBagCount
  }, [totalBagCount, reducedMotion])

  const selectTab = (tab: AtelierTabId) => {
    setMobileOpen(false)
    setActiveTab(tab)
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentTab: AtelierTabId) => {
    const idx = NAV_TABS.findIndex((t) => t.tab === currentTab)
    let nextIdx = idx
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % NAV_TABS.length
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + NAV_TABS.length) % NAV_TABS.length
    else if (event.key === 'Home') nextIdx = 0
    else if (event.key === 'End') nextIdx = NAV_TABS.length - 1
    else return

    event.preventDefault()
    const nextTab = NAV_TABS[nextIdx].tab
    selectTab(nextTab)
    window.requestAnimationFrame(() => document.getElementById(`nav-tab-${nextTab}`)?.focus())
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Editorial Announcement Bar */}
      <div className="border-b border-[var(--ma-border)] bg-[var(--ma-bg-alt)]/95 px-3 py-1.5 text-center backdrop-blur-md">
        <p className="font-mono-index flex items-center justify-center gap-x-2 text-[8.5px] uppercase tracking-[0.14em] text-[var(--ma-muted)] sm:gap-x-3 sm:text-[10px] sm:tracking-[0.18em]">
          <span className="inline-flex items-center gap-1 truncate text-[var(--ma-accent-strong)]">
            <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            Complimentary 2 × 2ml Sample Vials With Every Flacon
          </span>
          <span className="hidden opacity-40 sm:inline">•</span>
          <span className="hidden whitespace-nowrap sm:inline">Code AURELIA10 for 10% Off</span>
        </p>
      </div>

      {/* Main Glassmorphic Floating Nav */}
      <div
        className={`mx-auto max-w-7xl px-3 transition-all duration-300 sm:px-6 lg:px-8 ${
          scrolled ? 'py-1.5' : 'py-2'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="atelier-nav-bar flex items-center justify-between gap-2 rounded-full px-3 py-1.5 sm:px-4"
        >
          {/* Left: Mobile trigger + Brand Monogram */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] text-[var(--ma-text)] transition-colors hover:border-[var(--ma-border-hover)] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => selectTab('home')}
              className="group inline-flex cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--ma-border-hover)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)] transition-transform duration-500 group-hover:rotate-45">
                <svg viewBox="0 0 32 32" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M16 2 L18.5 13.5 L30 16 L18.5 18.5 L16 30 L13.5 18.5 L2 16 L13.5 13.5 Z" />
                </svg>
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-serif-display whitespace-nowrap text-base font-semibold tracking-[0.06em] text-[var(--ma-text)] sm:text-lg xl:text-xl">
                  MAISON AURELIA
                </span>
                <span className="font-mono-index hidden whitespace-nowrap text-[8.5px] uppercase tracking-[0.22em] text-[var(--ma-muted)] sm:block">
                  Haute Parfumerie
                </span>
              </div>
            </button>
          </div>

          {/* Center: Multi-Tab Pill Navigation (CodeForge architecture) */}
          <div className="hidden items-center gap-0.5 lg:flex" role="tablist" aria-label="Storefront tabs">
            {NAV_TABS.map((item) => {
              const isActive = activeTab === item.tab
              return (
                <button
                  key={item.tab}
                  id={`nav-tab-${item.tab}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tab-panel-${item.tab}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectTab(item.tab)}
                  onKeyDown={(e) => handleTabKeyDown(e, item.tab)}
                  className={`relative cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium tracking-wide transition-colors xl:px-3.5 xl:text-xs ${
                    isActive
                      ? 'text-[var(--ma-contrast-text)]'
                      : 'text-[var(--ma-muted)] hover:text-[var(--ma-text)]'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="aurelia-nav-pill"
                      transition={reducedMotion ? { duration: 0 } : SNAPPY_SPRING}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--ma-text)]"
                    />
                  ) : null}
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Right: Utility icons + Atelier Style sample toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setClientStudioOpen(!isClientStudioOpen)}
              title="Preview client design & animation samples"
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] px-3 py-1.5 text-[11px] font-medium text-[var(--ma-accent-strong)] transition-colors hover:border-[var(--ma-border-hover)] sm:inline-flex"
            >
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{THEME_LABELS[atelierTheme]}</span>
            </button>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search fragrances and notes"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-[var(--ma-text)] transition-colors hover:bg-[var(--ma-accent-soft)] hover:text-[var(--ma-accent-strong)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => selectTab('collection')}
              aria-label={`Saved wardrobe (${wishlist.length})`}
              title="Saved scents"
              className="relative hidden h-9 w-9 cursor-pointer place-items-center rounded-full text-[var(--ma-text)] transition-colors hover:bg-[var(--ma-accent-soft)] hover:text-[var(--ma-accent-strong)] sm:grid"
            >
              <Heart
                className={`h-4 w-4 ${wishlist.length > 0 ? 'fill-[var(--ma-accent)] text-[var(--ma-accent)]' : ''}`}
                aria-hidden="true"
              />
              {wishlist.length > 0 ? (
                <span className="font-mono-index absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-[var(--ma-accent)] text-[9px] font-bold text-[#070608]">
                  {wishlist.length}
                </span>
              ) : null}
            </button>

            {orders.length > 0 ? (
              <button
                type="button"
                onClick={openOrders}
                aria-label={`View recent orders (${orders.length})`}
                title="Order receipts"
                className="hidden h-9 w-9 cursor-pointer place-items-center rounded-full text-[var(--ma-text)] transition-colors hover:bg-[var(--ma-accent-soft)] hover:text-[var(--ma-accent-strong)] sm:grid"
              >
                <ReceiptText className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={openBag}
              aria-label={`Open shopping bag (${totalBagCount} items)`}
              className="atelier-btn-gold relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-semibold sm:px-4"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span
                ref={bagBadgeRef}
                className="font-mono-index inline-grid h-5 min-w-5 place-items-center rounded-full bg-[#070608]/15 px-1 text-[10px] font-bold"
              >
                {totalBagCount}
              </span>
            </button>
          </div>
        </nav>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
              transition={reducedMotion ? { duration: 0.01 } : LUXURY_SPRING}
              className="atelier-nav-bar mt-2.5 grid grid-cols-2 gap-2 rounded-3xl p-3 lg:hidden"
            >
              {NAV_TABS.map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => selectTab(item.tab)}
                  className={`cursor-pointer rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    activeTab === item.tab
                      ? 'bg-[var(--ma-text)] text-[var(--ma-contrast-text)]'
                      : 'text-[var(--ma-muted)] hover:bg-[var(--ma-accent-soft)] hover:text-[var(--ma-text)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  setClientStudioOpen(true)
                }}
                className="col-span-2 flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ma-accent-strong)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5" />
                  Client Design Samples: {THEME_LABELS[atelierTheme]}
                </span>
                <span className="font-mono-index text-[10px] uppercase">Switch</span>
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  )
}
