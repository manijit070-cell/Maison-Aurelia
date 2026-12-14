import type { Transition } from 'motion/react'

export const LUXURY_SPRING: Transition = {
  type: 'spring',
  stiffness: 210,
  damping: 28,
  mass: 0.9,
}

export const SNAPPY_SPRING: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 30,
  mass: 0.65,
}

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
