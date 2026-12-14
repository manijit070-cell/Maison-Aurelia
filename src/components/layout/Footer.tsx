import { useEffect, useRef, useState, type FormEvent } from 'react'
import { animate } from 'animejs'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowUp, Check, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useAtelierStore } from '../../store/useAtelierStore'

export function Footer({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const footerRef = useRef<HTMLElement | null>(null)
  const topIconRef = useRef<HTMLSpanElement | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const setActiveTab = useAtelierStore((s) => s.setActiveTab)
  const isCinematic = motionProfile === 'cinematic' && !reducedMotion

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })
  const giantY = useTransform(scrollYProgress, [0, 1], [isCinematic ? 36 : 0, 0])

  useEffect(() => {
    if (reducedMotion || !topIconRef.current) return
    const anim = animate(topIconRef.current, {
      translateY: [0, -3, 0],
      duration: 2400,
      loop: true,
      ease: 'inOutSine',
    })
    return () => {
      anim.revert()
    }
  }, [reducedMotion])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    setSubscribed(true)
    setNewsletterEmail('')
  }

  return (
    <footer
      ref={footerRef}
      className="relative z-10 overflow-hidden border-t border-[var(--ma-border)] bg-[var(--ma-bg-alt)] px-4 pb-8 pt-10 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-[var(--ma-border-hover)] bg-[var(--ma-accent-soft)] text-[var(--ma-accent-strong)]">
                <svg viewBox="0 0 32 32" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M16 2 L18.5 13.5 L30 16 L18.5 18.5 L16 30 L13.5 18.5 L2 16 L13.5 13.5 Z" />
                </svg>
              </span>
              <div>
                <p className="font-serif-display text-2xl font-semibold tracking-[0.06em]">
                  MAISON AURELIA
                </p>
                <p className="font-mono-index text-[10px] uppercase tracking-[0.22em] text-[var(--ma-muted)]">
                  Grasse • New Delhi • Mumbai
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--ma-muted)]">
              Small-batch Extraits de Parfum crafted with aged Assam oud, Kannauj rose otto, and
              cold-pressed botanicals. Delivered Pan-India in velvet coffrets.
            </p>

            {/* Private Atelier Invitation Newsletter */}
            <form onSubmit={handleSubscribe} className="mt-6 max-w-md">
              <p className="font-mono-index text-[10px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                Private Harvest Dispatch
              </p>
              {subscribed ? (
                <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--ma-accent)] bg-[var(--ma-accent-soft)] px-4 py-2 text-xs font-medium text-[var(--ma-success)]">
                  <Check className="h-3.5 w-3.5" />
                  You are on the private batch list. Use AURELIA10 at checkout.
                </p>
              ) : (
                <div className="mt-2 flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter email for batch releases..."
                    className="flex-1 rounded-full border border-[var(--ma-border)] bg-[var(--ma-bg)] px-4 py-2.5 text-xs text-[var(--ma-text)] outline-none placeholder:text-[var(--ma-muted)]/60 focus:border-[var(--ma-accent)]"
                  />
                  <button
                    type="submit"
                    aria-label="Join private dispatch"
                    className="atelier-btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 text-xs font-bold uppercase tracking-wider"
                  >
                    <span>Join</span>
                    <Send className="h-3 w-3" />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="font-mono-index text-[11px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                Creations
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--ma-muted)]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('collection')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    All Extraits
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('coffret')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    Discovery Coffrets
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('concierge')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    Scent Concierge
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ritual')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    Olfactory Pyramid
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono-index text-[11px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                Maison
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--ma-muted)]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('maison')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    Maceration Craft
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('collection')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    Bottle Engraving
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('coffret')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left transition-colors hover:text-[var(--ma-text)]"
                  >
                    Corporate Gifting
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="font-mono-index text-[11px] uppercase tracking-[0.2em] text-[var(--ma-accent)]">
                Concierge
              </h4>
              <ul className="mt-4 space-y-2.5 text-xs text-[var(--ma-muted)]">
                <li className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                  Khan Market Atelier, New Delhi
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                  +91 98100 42108
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
                  concierge@maisonaurelia.in
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back to Top */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--ma-border)] pt-6 text-xs text-[var(--ma-muted)] sm:flex-row">
          <p className="font-mono-index uppercase tracking-widest">
            Maison Aurelia &copy; 2026 — Frontend Storefront Showcase
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="atelier-nav-bar inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[var(--ma-text)] hover:border-[var(--ma-accent)]"
          >
            <span>Back to Top</span>
            <span ref={topIconRef} className="inline-grid place-items-center">
              <ArrowUp className="h-3.5 w-3.5 text-[var(--ma-accent)]" />
            </span>
          </button>
        </div>

        {/* Giant Parallax Brand Watermark (CodeForge inspired) */}
        <motion.p
          style={{ y: giantY }}
          aria-hidden="true"
          className="font-serif-display pointer-events-none mt-6 select-none text-center text-[clamp(2rem,8.5vw,6.2rem)] font-semibold leading-none tracking-[0.04em] text-[var(--ma-text)] opacity-[0.04]"
        >
          MAISON AURELIA
        </motion.p>
      </div>
    </footer>
  )
}
