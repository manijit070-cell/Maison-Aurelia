import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { LUXURY_EASE } from '../../lib/motionTokens'

interface BlurFadeProps {
  children: ReactNode
  className?: string
  duration?: number
  delay?: number
  offset?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  reducedMotion?: boolean
  inView?: boolean
}

/**
 * Magic UI-inspired editorial BlurFade reveal using compositor transforms & opacity,
 * gracefully degrading to static opacity under prefers-reduced-motion.
 */
export function BlurFade({
  children,
  className,
  duration = 0.45,
  delay = 0,
  offset = 8,
  direction = 'up',
  reducedMotion = false,
  inView = true,
}: BlurFadeProps) {
  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y'
  const sign = direction === 'down' || direction === 'right' ? -offset : offset

  const initial = {
    [axis]: sign,
    opacity: 0,
    filter: 'blur(6px)',
  }
  const visible = {
    [axis]: 0,
    opacity: 1,
    filter: 'blur(0px)',
  }

  return (
    <motion.div
      initial={initial}
      animate={inView ? undefined : visible}
      whileInView={inView ? visible : undefined}
      viewport={inView ? { once: true, amount: 0.15 } : undefined}
      transition={{
        delay: 0.03 + delay,
        duration,
        ease: LUXURY_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
