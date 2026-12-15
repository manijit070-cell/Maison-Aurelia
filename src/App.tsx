import { lazy, Suspense, useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { CinematicBottleScroll } from './components/sections/CinematicBottleScroll'
import { HeroSection } from './components/sections/HeroSection'
import { ScrollAtelierShowcase } from './components/sections/ScrollAtelierShowcase'
import { CollectionCatalog } from './components/sections/CollectionCatalog'
import { FeaturedReserve } from './components/sections/FeaturedReserve'
import { CoffretBuilder } from './components/sections/CoffretBuilder'
import { ScentConcierge } from './components/sections/ScentConcierge'
import { MaisonCraftAndFaq } from './components/sections/MaisonCraftAndFaq'
import { FlaconDetailModal } from './components/modals/FlaconDetailModal'
import { BagDrawer } from './components/modals/BagDrawer'
import { CheckoutModal } from './components/modals/CheckoutModal'
import { SearchAndOrdersModals } from './components/modals/SearchAndOrdersModals'
import { ClientPreviewStudio } from './components/modals/ClientPreviewStudio'
import { ScrollProgressThread } from './components/ui/MotionPrimitives'
import { LUXURY_EASE, LUXURY_SPRING } from './lib/motionTokens'
import { mountLenisScroll } from './lib/lenisScroll'
import { useAtelierStore } from './store/useAtelierStore'
import type { AtelierTabId } from './types/perfume'

const LazySillageWave3D = lazy(() =>
  import('./components/three/SillageWave3D').then((m) => ({ default: m.SillageWave3D })),
)

const TAB_IDS: AtelierTabId[] = [
  'home',
  'collection',
  'coffret',
  'ritual',
  'concierge',
  'maison',
]

const MARQUEE_NOTES = [
  'EXTRAIT DE PARFUM 32%',
  '90-DAY COLD MACERATION',
  'KASHMIRI SAFFRON',
  'AGED ASSAM OUD',
  'KANNAUJ ROSE OTTO',
  'MYSORE SANDALWOOD',
  'COMPLIMENTARY 2ML SAMPLE VIALS',
  'DIAMOND-TIP ENGRAVING',
]

function OlfactoryMarquee() {
  return (
    <div className="relative z-10 overflow-hidden border-y border-[var(--ma-border)] bg-[var(--ma-bg-alt)]/90 py-3.5 backdrop-blur-md">
      <div className="atelier-marquee-track items-center gap-10">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-10 pr-10">
            {MARQUEE_NOTES.map((item) => (
              <div key={`${dup}-${item}`} className="flex items-center gap-10">
                <span className="font-mono-index text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--ma-muted)]">
                  {item}
                </span>
                <span className="h-1.5 w-1.5 rotate-45 bg-[var(--ma-accent)]" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function App() {
  const systemReduced = Boolean(useReducedMotion())
  const activeTab = useAtelierStore((s) => s.activeTab)
  const syncTabFromHash = useAtelierStore((s) => s.syncTabFromHash)
  const atelierTheme = useAtelierStore((s) => s.atelierTheme)
  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const toastMessage = useAtelierStore((s) => s.toastMessage)
  const clearToast = useAtelierStore((s) => s.clearToast)
  const openBag = useAtelierStore((s) => s.openBag)

  useEffect(() => {
    document.documentElement.setAttribute('data-atelier-theme', atelierTheme)
  }, [atelierTheme])

  useEffect(() => {
    return mountLenisScroll(!systemReduced && motionProfile === 'cinematic')
  }, [systemReduced, motionProfile])

  useEffect(() => {
    const onHashOrPop = () => syncTabFromHash()
    window.addEventListener('popstate', onHashOrPop)
    window.addEventListener('hashchange', onHashOrPop)
    return () => {
      window.removeEventListener('popstate', onHashOrPop)
      window.removeEventListener('hashchange', onHashOrPop)
    }
  }, [syncTabFromHash])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => clearToast(), 3200)
    return () => window.clearTimeout(timer)
  }, [toastMessage, clearToast])

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--ma-bg)] text-[var(--ma-text)]">
      {/* Live 3D Silk-Sillage WebGL Horizon on secondary tabs (Home runs dedicated 3D bottle scene) */}
      {activeTab !== 'home' ? (
        <Suspense fallback={null}>
          <LazySillageWave3D
            reducedMotion={systemReduced || motionProfile === 'editorial'}
            theme={atelierTheme}
          />
        </Suspense>
      ) : null}

      {/* Scroll-linked Top Hairline */}
      <ScrollProgressThread reducedMotion={systemReduced} />

      <Navbar reducedMotion={systemReduced} />

      <main className="relative z-10">
        {/* Opacity-only transition keeps CSS position:sticky working reliably inside active tabs */}
        <motion.div
          key={activeTab}
          id={`tab-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`nav-tab-${activeTab}`}
          tabIndex={-1}
          initial={systemReduced ? { opacity: 0 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={
            systemReduced ? { duration: 0.01 } : { duration: 0.38, ease: LUXURY_EASE }
          }
        >
          {activeTab === 'home' ? (
            <>
              <CinematicBottleScroll reducedMotion={systemReduced} />
              <OlfactoryMarquee />
            </>
          ) : null}

          {activeTab === 'collection' ? (
            <>
              <CollectionCatalog reducedMotion={systemReduced} />
              <OlfactoryMarquee />
              <FeaturedReserve reducedMotion={systemReduced} />
            </>
          ) : null}

          {activeTab === 'coffret' ? <CoffretBuilder reducedMotion={systemReduced} /> : null}

          {activeTab === 'ritual' ? <ScrollAtelierShowcase reducedMotion={systemReduced} /> : null}

          {activeTab === 'concierge' ? <ScentConcierge reducedMotion={systemReduced} /> : null}

          {activeTab === 'maison' ? (
            <>
              <HeroSection reducedMotion={systemReduced} />
              <OlfactoryMarquee />
              <MaisonCraftAndFaq reducedMotion={systemReduced} />
            </>
          ) : null}

          <Footer reducedMotion={systemReduced} />
        </motion.div>

        {TAB_IDS.map((tabId) =>
          tabId === activeTab ? null : (
            <div
              key={tabId}
              id={`tab-panel-${tabId}`}
              role="tabpanel"
              aria-labelledby={`nav-tab-${tabId}`}
              hidden
            />
          ),
        )}
      </main>

      {/* Interactive Modals & Drawers */}
      <FlaconDetailModal reducedMotion={systemReduced} />
      <BagDrawer reducedMotion={systemReduced} />
      <CheckoutModal reducedMotion={systemReduced} />
      <SearchAndOrdersModals reducedMotion={systemReduced} />
      <ClientPreviewStudio reducedMotion={systemReduced} />

      {/* Subtle Bottom-Right Toast Notification */}
      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            initial={systemReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={systemReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={LUXURY_SPRING}
            role="status"
            className="atelier-nav-bar fixed bottom-5 left-16 right-4 z-[85] flex max-w-sm items-center gap-3 rounded-full px-4 py-2.5 text-xs font-medium text-[var(--ma-text)] shadow-2xl sm:left-auto sm:right-5"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ma-accent-strong)]" />
            <span className="truncate">{toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                clearToast()
                openBag()
              }}
              className="shrink-0 cursor-pointer font-semibold text-[var(--ma-accent-strong)] underline"
            >
              View Bag
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default App
