import type { Variants } from 'framer-motion'
import { tokens } from '../tokens'

export const reveal: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: tokens.motion.durationNormal / 1000,
      ease: tokens.motion.easeOut,
      delay: Math.min(i * 0.06, 0.36),
    },
  }),
}

export const modalOverlay: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: tokens.motion.durationHover / 1000, ease: tokens.motion.easeOut },
  },
  exit: {
    opacity: 0,
    transition: { duration: tokens.motion.durationInstant / 1000, ease: tokens.motion.easeOut },
  },
}

export const modalPanel: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: tokens.motion.durationFast / 1000, ease: tokens.motion.easeOut },
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.98,
    transition: { duration: tokens.motion.durationInstant / 1000, ease: tokens.motion.easeOut },
  },
}

export const mobileDrawer: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: tokens.motion.durationFast / 1000, ease: tokens.motion.easeOut },
  },
  exit: {
    opacity: 0,
    y: -16,
    transition: { duration: tokens.motion.durationHover / 1000, ease: tokens.motion.easeOut },
  },
}

export const mobileDrawerLink: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: tokens.motion.durationFast / 1000,
      ease: tokens.motion.easeOut,
      delay: Math.min(i * 0.06, 0.4),
    },
  }),
}
