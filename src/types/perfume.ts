export type OlfactoryFamily =
  | 'All'
  | 'Oud & Amber'
  | 'Floral & Rose'
  | 'Citrus & Neroli'
  | 'Wood & Spice'

export type AtelierThemeId = 'nocturne' | 'ivory' | 'emerald'
export type MotionProfileId = 'cinematic' | 'editorial'
export type AtelierTabId = 'home' | 'collection' | 'coffret' | 'ritual' | 'concierge' | 'maison'

export type PerfumeVariant = {
  id: string
  volume: string
  price: number
  originalPrice?: number
  inStock: boolean
}

export type Perfume = {
  id: string
  slug: string
  code: string
  name: string
  subtitle: string
  family: Exclude<OlfactoryFamily, 'All'>
  concentration: string
  concentrationPct: number
  macerationDays: number
  batchCode: string
  image: string
  tagline: string
  description: string
  moodTags: string[]
  intensity: 'Intimate' | 'Moderate' | 'Commanding'
  longevityHours: number
  sillageScore: number
  complexityScore: number
  notes: {
    top: string[]
    heart: string[]
    base: string[]
  }
  variants: PerfumeVariant[]
  rating: number
  reviewCount: number
  isFeatured?: boolean
  badge?: string
  reviews: {
    author: string
    city: string
    rating: number
    quote: string
  }[]
}

export type CartItem = {
  key: string
  perfumeId: string
  name: string
  subtitle: string
  image: string
  variantId: string
  volume: string
  price: number
  quantity: number
  engraving?: string
  isCoffret?: boolean
  coffretSelections?: string[]
}

export type PromoCode = {
  code: string
  type: 'percent' | 'flat'
  value: number
  label: string
  minSubtotal?: number
}

export type OrderRecord = {
  id: string
  createdAt: string
  customerName: string
  email: string
  phone: string
  city: string
  address: string
  paymentMethod: string
  items: CartItem[]
  freeSamples: string[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  giftWrap: boolean
  giftNote?: string
}
