import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { ChevronDown, Droplets, Gem, Leaf, Sparkles } from 'lucide-react'
import { MAISON_FAQS } from '../../data/fragrances'
import {
  AtelierReveal,
  SectionHeading,
  SpotlightSurface,
} from '../ui/MotionPrimitives'
import { LUXURY_EASE } from '../../lib/motionTokens'
import { useAtelierStore } from '../../store/useAtelierStore'

const CRAFT_PILLARS = [
  {
    icon: Leaf,
    tag: '01 · Provenance',
    title: 'Single-Origin Botanicals',
    copy: 'Every flacon pairs Grasse floral absolutes with Pampore Kashmiri saffron, Kannauj copper-deg rose otto, and ethically aged Assam agarwood.',
  },
  {
    icon: Droplets,
    tag: '02 · Patience',
    title: '90-Day Cold Maceration',
    copy: 'We rest each blended concentrate in darkened glass amphorae for three to four months before filtration so sharp edges melt into silk.',
  },
  {
    icon: Gem,
    tag: '03 · Presentation',
    title: 'Weighted Crystal & Brass',
    copy: 'Thick-walled optical crystal bottles crowned with knurled solid brass caps, velvet gift coffrets, and diamond-tip monogram engraving.',
  },
]

const RITUAL_STEPS = [
  {
    step: '01',
    label: 'Discovery',
    title: 'Choose Flacon or Coffret',
    copy: 'Pick full 50ml/100ml decanters or curate a 3- or 5-vial Discovery Coffret with complimentary sample testers.',
  },
  {
    step: '02',
    label: 'Personalize',
    title: 'Engrave & Seal by Hand',
    copy: 'Add bespoke bottle initials or a satin-ribbon gift message inside our New Delhi & Grasse concierge atelier.',
  },
  {
    step: '03',
    label: 'Delivery',
    title: 'White-Glove Dispatch',
    copy: 'Insured temperature-guarded shipping across India with sample blotter cards to test before breaking your bottle seal.',
  },
]

export function MaisonCraftAndFaq({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const processRef = useRef<HTMLDivElement | null>(null)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)
  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)
  const isCinematic = motionProfile === 'cinematic' && !reducedMotion

  // CodeForge signature scroll-drawn line connecting the 3 ritual steps
  const { scrollYProgress } = useScroll({
    target: processRef,
    offset: ['start 78%', 'end 55%'],
  })
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <>
      {/* Why Maison Aurelia Spotlight Pillars (Pink Farm "Why Pink Farm" + CodeForge SpotlightPanel) */}
      <section
        id="craft"
        className="relative border-t border-[var(--ma-border)] px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Maison Philosophy"
            title="No shortcuts,"
            accentWord="only raw permanence."
            copy="Designed like high jewelry—every note is sourced at peak harvest, chilled, macerated, and poured by hand."
            align="center"
            reducedMotion={reducedMotion}
          />

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {CRAFT_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon
              return (
                <AtelierReveal key={pillar.title} delay={idx * 0.08} reducedMotion={reducedMotion}>
                  <SpotlightSurface disabled={reducedMotion} className="h-full p-7 sm:p-8">
                    <div className="flex items-center justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[var(--ma-border)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[var(--ma-muted)]">
                        {pillar.tag}
                      </span>
                    </div>
                    <h3 className="font-serif-display mt-6 text-2xl font-semibold text-[var(--ma-text)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--ma-muted)]">
                      {pillar.copy}
                    </p>
                  </SpotlightSurface>
                </AtelierReveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3-Step Acquisition Ritual with Scroll-Drawn Horizontal Progress Thread */}
      <section
        ref={processRef}
        className="relative border-y border-[var(--ma-border)] bg-[var(--ma-bg-alt)]/70 px-4 py-10 backdrop-blur-sm sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Acquisition Ritual"
            title="Simple. Insured."
            accentWord="Unforgettable."
            align="center"
            reducedMotion={reducedMotion}
          />

          <div className="relative mt-10">
            <div className="pointer-events-none absolute left-10 right-10 top-6 hidden h-[1px] bg-[var(--ma-border)] md:block">
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-[var(--ma-accent)] to-[var(--ma-accent-strong)]"
                style={{ scaleX: isCinematic ? lineScale : 1 }}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {RITUAL_STEPS.map((item, idx) => (
                <AtelierReveal key={item.step} delay={idx * 0.08} reducedMotion={reducedMotion}>
                  <SpotlightSurface disabled={reducedMotion} className="h-full p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-index grid h-11 w-11 place-items-center rounded-full border border-[var(--ma-accent)] bg-[var(--ma-bg)] text-xs font-bold text-[var(--ma-accent-strong)]">
                        {item.step}
                      </span>
                      <span className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[var(--ma-muted)]">
                        {item.label}
                      </span>
                    </div>
                    <h3 className="font-serif-display mt-6 text-2xl font-semibold text-[var(--ma-text)]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--ma-muted)]">
                      {item.copy}
                    </p>
                  </SpotlightSurface>
                </AtelierReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial FAQ Accordion */}
      <section className="relative px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            eyebrow="Atelier Concierge"
            title="Questions before you"
            accentWord="unseal."
            align="center"
            reducedMotion={reducedMotion}
          />

          <div className="mt-12 space-y-3.5">
            {MAISON_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <AtelierReveal key={faq.q} delay={idx * 0.05} reducedMotion={reducedMotion}>
                  <div className="atelier-surface overflow-hidden rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-serif-display text-lg font-semibold text-[var(--ma-text)] sm:text-xl">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--ma-accent)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.32, ease: LUXURY_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-[var(--ma-border)] px-6 pb-5 pt-4 text-sm leading-relaxed text-[var(--ma-muted)]">
                            {faq.a}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </AtelierReveal>
              )
            })}
          </div>

          {/* Final Editorial CTA */}
          <AtelierReveal reducedMotion={reducedMotion} className="mt-16">
            <SpotlightSurface
              disabled={reducedMotion}
              className="border-[var(--ma-border-hover)] p-8 text-center sm:p-14"
            >
              <p className="font-mono-index inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[var(--ma-accent)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Private Gifting &amp; Corporate Bespoke Orders
              </p>
              <h2 className="font-serif-display mt-3 text-3xl font-semibold text-[var(--ma-text)] sm:text-5xl">
                A single drop changes the room.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--ma-muted)] sm:text-base">
                Explore all seven small-batch creations or curate a velvet Discovery Coffret with
                two complimentary sample vials at checkout.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('collection')}
                  className="atelier-btn-gold inline-flex min-h-11 cursor-pointer items-center rounded-full px-7 text-xs font-bold uppercase tracking-[0.16em]"
                >
                  Shop Collection
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('coffret')}
                  className="atelier-btn-ghost inline-flex min-h-11 cursor-pointer items-center rounded-full px-7 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Build Discovery Box
                </button>
              </div>
            </SpotlightSurface>
          </AtelierReveal>
        </div>
      </section>
    </>
  )
}
