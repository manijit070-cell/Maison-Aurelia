import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { useAtelierStore } from '../../store/useAtelierStore'
import { LUXURY_EASE } from '../../lib/motionTokens'

const revealStyle: CSSProperties = { willChange: 'opacity, transform, filter' }

export function ScrollProgressThread({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  if (reducedMotion) return null

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 top-0 z-50 h-[2px] w-full origin-left bg-gradient-to-r from-[var(--ma-accent)] via-[var(--ma-accent-strong)] to-[var(--ma-accent)]"
      style={{ scaleX }}
    />
  )
}

export function AtelierReveal({
  children,
  delay = 0,
  className = '',
  reducedMotion = false,
}: {
  children: ReactNode
  delay?: number
  className?: string
  reducedMotion?: boolean
}) {
  const motionProfile = useAtelierStore((s) => s.motionProfile)
  const isCinematic = motionProfile === 'cinematic' && !reducedMotion

  return (
    <motion.div
      initial={
        reducedMotion
          ? false
          : isCinematic
            ? { opacity: 0, y: 24, filter: 'blur(7px)' }
            : { opacity: 0, y: 12 }
      }
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.14 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: isCinematic ? 0.72 : 0.45, delay, ease: LUXURY_EASE }
      }
      style={revealStyle}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function SpotlightSurface({
  children,
  className = '',
  disabled = false,
}: {
  children: ReactNode
  className?: string
  disabled?: boolean
}) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const glowRef = useRef<HTMLDivElement | null>(null)

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled || !panelRef.current || !glowRef.current) return
    const rect = panelRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    glowRef.current.style.opacity = '1'
    glowRef.current.style.background = `radial-gradient(440px circle at ${x}px ${y}px, var(--ma-spotlight), transparent 58%)`
  }

  const handleMouseLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = '0'
    }
  }

  return (
    <div
      ref={panelRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`atelier-surface relative overflow-hidden rounded-3xl ${className}`}
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300"
        aria-hidden="true"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  accentWord,
  copy,
  align = 'left',
  reducedMotion = false,
}: {
  eyebrow: string
  title: string
  accentWord?: string
  copy?: string
  align?: 'left' | 'center'
  reducedMotion?: boolean
}) {
  const alignClass = align === 'center' ? 'mx-auto text-center items-center' : 'text-left items-start'
  return (
    <AtelierReveal reducedMotion={reducedMotion} className={`flex max-w-3xl flex-col ${alignClass}`}>
      <p className="font-mono-index inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--ma-accent)]">
        <span className="h-[1px] w-4 bg-[var(--ma-accent)] opacity-70" />
        {eyebrow}
      </p>
      <h2 className="font-serif-display mt-2 text-2xl font-semibold leading-[1.08] tracking-[-0.015em] text-[var(--ma-text)] sm:text-4xl lg:text-[2.65rem]">
        {title}{' '}
        {accentWord ? (
          <span className="font-serif-editorial font-normal italic text-[var(--ma-accent-strong)]">
            {accentWord}
          </span>
        ) : null}
      </h2>
      {copy ? (
        <p
          className={`mt-2.5 max-w-xl text-xs leading-relaxed text-[var(--ma-muted)] sm:text-sm ${
            align === 'center' ? 'mx-auto' : ''
          }`}
        >
          {copy}
        </p>
      ) : null}
    </AtelierReveal>
  )
}
