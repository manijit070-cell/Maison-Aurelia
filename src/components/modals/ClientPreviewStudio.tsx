import { AnimatePresence, motion } from 'motion/react'
import { Check, Palette, Sliders, Sparkles, X } from 'lucide-react'
import { useAtelierStore } from '../../store/useAtelierStore'
import type { AtelierTabId, AtelierThemeId, MotionProfileId } from '../../types/perfume'
import { LUXURY_SPRING } from '../../lib/motionTokens'

const THEME_SAMPLES: {
  id: AtelierThemeId
  name: string
  mood: string
  swatches: [string, string, string]
}[] = [
  {
    id: 'nocturne',
    name: '01 · Nocturne Obsidian',
    mood: 'Dark velvet obsidian, champagne gold & chiaroscuro drama',
    swatches: ['#070608', '#d4af7a', '#f6f1e7'],
  },
  {
    id: 'ivory',
    name: '02 · Atelier Ivory',
    mood: 'Sunlit Parisian alabaster, deep botanical green & antique bronze',
    swatches: ['#faf6f0', '#14221b', '#a66f47'],
  },
  {
    id: 'emerald',
    name: '03 · Royal Oud Emerald',
    mood: 'Palace jade-noir, 24k burnished saffron gold & ivory silk',
    swatches: ['#06120e', '#e0b86b', '#f5efe3'],
  },
]

const MOTION_SAMPLES: { id: MotionProfileId; name: string; desc: string }[] = [
  {
    id: 'cinematic',
    name: 'Cinematic Silk (Full CodeForge + 3D Scroll)',
    desc: 'WebGL sillage waves, 3D perspective stage, blur-reveals & hover portals',
  },
  {
    id: 'editorial',
    name: 'Editorial Crisp (Minimalist Couture)',
    desc: 'Restrained opacity fades & reduced parallax for classic heritage houses',
  },
]

export function ClientPreviewStudio({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const isOpen = useAtelierStore((s) => s.isClientStudioOpen)
  const setOpen = useAtelierStore((s) => s.setClientStudioOpen)
  const atelierTheme = useAtelierStore((s) => s.atelierTheme)
  const setAtelierTheme = useAtelierStore((s) => s.setAtelierTheme)
  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const setMotionProfile = useAtelierStore((s) => s.setMotionProfile)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)

  const jumpToTab = (tab: AtelierTabId) => {
    setOpen(false)
    setActiveTab(tab)
  }

  return (
    <>
      {/* Discreet Floating Studio Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!isOpen)}
        aria-label="Open Client Design & Animation Sample Studio"
        className="atelier-nav-bar fixed bottom-5 left-5 z-40 hidden cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold text-[var(--ma-text)] transition-transform hover:-translate-y-0.5 sm:inline-flex"
      >
        <Palette className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
        <span className="hidden sm:inline">Client Samples</span>
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={reducedMotion ? { duration: 0.01 } : LUXURY_SPRING}
            role="dialog"
            aria-label="Client design and animation selector"
            className="atelier-surface fixed bottom-16 left-4 right-4 z-50 max-w-md rounded-3xl p-5 shadow-2xl sm:left-5 sm:right-auto sm:w-[390px]"
          >
            <div className="flex items-start justify-between border-b border-[var(--ma-border)] pb-3">
              <div>
                <p className="font-mono-index inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                  <Sparkles className="h-3 w-3" />
                  Client Presentation Studio
                </p>
                <h3 className="font-serif-display mt-0.5 text-xl font-semibold">
                  Select Aesthetic &amp; Motion Direction
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close studio switcher"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[var(--ma-border)] text-[var(--ma-muted)] hover:text-[var(--ma-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3 Luxury Palette Samples */}
            <div className="mt-4 space-y-2">
              <p className="font-mono-index text-[10px] uppercase tracking-[0.18em] text-[var(--ma-muted)]">
                Visual Palette Sample
              </p>
              {THEME_SAMPLES.map((sample) => {
                const active = atelierTheme === sample.id
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setAtelierTheme(sample.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)]'
                        : 'border-[var(--ma-border)] bg-[var(--ma-bg)]/45 hover:border-[var(--ma-border-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--ma-text)]">{sample.name}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--ma-muted)]">{sample.mood}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {sample.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      {active ? <Check className="ml-1 h-3.5 w-3.5 text-[var(--ma-accent)]" /> : null}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Motion Profile Toggle */}
            <div className="mt-4 space-y-2">
              <p className="font-mono-index inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[var(--ma-muted)]">
                <Sliders className="h-3 w-3" />
                Animation Choreography
              </p>
              {MOTION_SAMPLES.map((profile) => {
                const active = motionProfile === profile.id
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => setMotionProfile(profile.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[var(--ma-accent)] bg-[var(--ma-accent-soft)]'
                        : 'border-[var(--ma-border)] bg-[var(--ma-bg)]/45 hover:border-[var(--ma-border-hover)]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--ma-text)]">{profile.name}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--ma-muted)]">{profile.desc}</p>
                    </div>
                    {active ? <Check className="h-3.5 w-3.5 shrink-0 text-[var(--ma-accent)]" /> : null}
                  </button>
                )
              })}
            </div>

            {/* Quick Section Tour */}
            <div className="mt-4 border-t border-[var(--ma-border)] pt-3">
              <p className="font-mono-index mb-2 text-[10px] uppercase tracking-[0.18em] text-[var(--ma-muted)]">
                Jump to Animated Highlights
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Bottle Scroll Stage', tab: 'home' as const },
                  { label: 'Collection & Portal', tab: 'collection' as const },
                  { label: 'Discovery Coffret', tab: 'coffret' as const },
                  { label: '3D Scent Ritual', tab: 'ritual' as const },
                  { label: 'Scent Concierge', tab: 'concierge' as const },
                  { label: 'Maison Story', tab: 'maison' as const },
                ].map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => jumpToTab(item.tab)}
                    className="cursor-pointer rounded-full border border-[var(--ma-border)] px-3 py-1 text-[10px] font-medium text-[var(--ma-text)] hover:border-[var(--ma-accent)] hover:text-[var(--ma-accent-strong)]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
