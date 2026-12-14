import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AtelierTabId,
  AtelierThemeId,
  CartItem,
  MotionProfileId,
  OrderRecord,
  PromoCode,
} from '../types/perfume'
import { PROMO_CODES } from '../data/fragrances'

const VALID_TABS: AtelierTabId[] = [
  'home',
  'collection',
  'coffret',
  'ritual',
  'concierge',
  'maison',
]

export function getTabFromHash(): AtelierTabId {
  if (typeof window === 'undefined') return 'home'
  const raw = window.location.hash.replace('#', '') as AtelierTabId
  return VALID_TABS.includes(raw) ? raw : 'home'
}

type AtelierState = {
  cart: CartItem[]
  freeSamples: string[]
  wishlist: string[]
  appliedPromo: PromoCode | null
  orders: OrderRecord[]
  atelierTheme: AtelierThemeId
  motionProfile: MotionProfileId
  activeTab: AtelierTabId

  isBagOpen: boolean
  isCheckoutOpen: boolean
  isSearchOpen: boolean
  isOrdersOpen: boolean
  isClientStudioOpen: boolean
  activePerfumeId: string | null
  toastMessage: string | null

  setActiveTab: (tab: AtelierTabId, pushHistory?: boolean) => void
  syncTabFromHash: () => void
  setAtelierTheme: (theme: AtelierThemeId) => void
  setMotionProfile: (profile: MotionProfileId) => void
  openBag: () => void
  closeBag: () => void
  openCheckout: () => void
  closeCheckout: () => void
  openSearch: () => void
  closeSearch: () => void
  openOrders: () => void
  closeOrders: () => void
  setClientStudioOpen: (open: boolean) => void
  openPerfumeModal: (id: string | null) => void
  showToast: (msg: string) => void
  clearToast: () => void

  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  updateQuantity: (key: string, quantity: number) => void
  removeFromCart: (key: string) => void
  clearCart: () => void

  toggleFreeSample: (perfumeId: string) => void
  toggleWishlist: (perfumeId: string) => void
  applyPromoCode: (rawCode: string, subtotal: number) => { ok: boolean; message: string }
  clearPromoCode: () => void
  recordOrder: (order: OrderRecord) => void
}

export const useAtelierStore = create<AtelierState>()(
  persist(
    (set, get) => ({
      cart: [],
      freeSamples: ['safran-oud-01', 'rose-de-velours'],
      wishlist: [],
      appliedPromo: null,
      orders: [],
      atelierTheme: 'nocturne',
      motionProfile: 'cinematic',
      activeTab: getTabFromHash(),

      isBagOpen: false,
      isCheckoutOpen: false,
      isSearchOpen: false,
      isOrdersOpen: false,
      isClientStudioOpen: false,
      activePerfumeId: null,
      toastMessage: null,

      setActiveTab: (tab, pushHistory = true) => {
        const nextTab = VALID_TABS.includes(tab) ? tab : 'home'
        if (typeof window !== 'undefined') {
          if (pushHistory) {
            const nextHash = nextTab === 'home' ? '' : `#${nextTab}`
            const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`
            if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
              window.history.pushState(null, '', nextUrl)
            }
          }
          window.scrollTo({ top: 0, behavior: 'auto' })
        }
        set({ activeTab: nextTab })
      },

      syncTabFromHash: () => {
        set({ activeTab: getTabFromHash() })
      },

      setAtelierTheme: (theme) => {
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-atelier-theme', theme)
        }
        set({ atelierTheme: theme })
      },
      setMotionProfile: (motionProfile) => set({ motionProfile }),
      openBag: () => set({ isBagOpen: true }),
      closeBag: () => set({ isBagOpen: false }),
      openCheckout: () => set({ isBagOpen: false, isCheckoutOpen: true }),
      closeCheckout: () => set({ isCheckoutOpen: false }),
      openSearch: () => set({ isSearchOpen: true }),
      closeSearch: () => set({ isSearchOpen: false }),
      openOrders: () => set({ isOrdersOpen: true }),
      closeOrders: () => set({ isOrdersOpen: false }),
      setClientStudioOpen: (isClientStudioOpen) => set({ isClientStudioOpen }),
      openPerfumeModal: (activePerfumeId) => set({ activePerfumeId }),
      showToast: (toastMessage) => set({ toastMessage }),
      clearToast: () => set({ toastMessage: null }),

      addToCart: (incoming, quantity = 1) => {
        set((state) => {
          const existing = state.cart.find((item) => item.key === incoming.key)
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.key === incoming.key
                  ? { ...item, quantity: Math.min(12, item.quantity + quantity) }
                  : item,
              ),
              toastMessage: `Added another ${incoming.name} (${incoming.volume}) to your bag`,
            }
          }
          return {
            cart: [...state.cart, { ...incoming, quantity }],
            toastMessage: `${incoming.name} (${incoming.volume}) added to your bag`,
          }
        })
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          set((state) => ({ cart: state.cart.filter((item) => item.key !== key) }))
          return
        }
        set((state) => ({
          cart: state.cart.map((item) =>
            item.key === key ? { ...item, quantity: Math.min(12, quantity) } : item,
          ),
        }))
      },

      removeFromCart: (key) => {
        set((state) => ({ cart: state.cart.filter((item) => item.key !== key) }))
      },

      clearCart: () => set({ cart: [], appliedPromo: null }),

      toggleFreeSample: (perfumeId) => {
        set((state) => {
          if (state.freeSamples.includes(perfumeId)) {
            return { freeSamples: state.freeSamples.filter((id) => id !== perfumeId) }
          }
          if (state.freeSamples.length >= 2) {
            return { freeSamples: [state.freeSamples[1], perfumeId] }
          }
          return { freeSamples: [...state.freeSamples, perfumeId] }
        })
      },

      toggleWishlist: (perfumeId) => {
        const exists = get().wishlist.includes(perfumeId)
        set((state) => ({
          wishlist: exists
            ? state.wishlist.filter((id) => id !== perfumeId)
            : [...state.wishlist, perfumeId],
          toastMessage: exists ? 'Removed from saved wardrobe' : 'Saved to your fragrance wardrobe',
        }))
      },

      applyPromoCode: (rawCode, subtotal) => {
        const normalized = rawCode.trim().toUpperCase()
        const match = PROMO_CODES.find((p) => p.code === normalized)
        if (!match) {
          return { ok: false, message: 'Code not recognized. Try AURELIA10, FIRSTSCENT, or COFFRET15.' }
        }
        if (match.minSubtotal && subtotal < match.minSubtotal) {
          return {
            ok: false,
            message: `${match.code} requires a minimum subtotal of ₹${match.minSubtotal.toLocaleString('en-IN')}.`,
          }
        }
        set({ appliedPromo: match })
        return { ok: true, message: `${match.label} applied.` }
      },

      clearPromoCode: () => set({ appliedPromo: null }),

      recordOrder: (order) => {
        set((state) => ({
          orders: [order, ...state.orders].slice(0, 15),
          cart: [],
          appliedPromo: null,
        }))
      },
    }),
    {
      name: 'maison-aurelia-atelier-v1',
      partialize: (state) => ({
        cart: state.cart,
        freeSamples: state.freeSamples,
        wishlist: state.wishlist,
        appliedPromo: state.appliedPromo,
        orders: state.orders,
        atelierTheme: state.atelierTheme,
        motionProfile: state.motionProfile,
      }),
    },
  ),
)
