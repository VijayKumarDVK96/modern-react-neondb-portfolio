/**
 * Obsidian Architectural Studio Portfolio Design Tokens
 * Single source of truth for motion constants and palette.
 */

export const tokens = {
  color: {
    textPrimary: '#f4f4f5',
    textSecondary: '#a1a1aa',
    textTertiary: '#ffffff',
    textInverse: '#09090b',
    surfaceMuted: '#050507',
    surfaceStrong: '#09090b',
    accentPrimary: '#6366f1',
    accentCoral: '#fb7185',
    accentAmber: '#f59e0b',
    accentCyan: '#38bdf8',
    accentEmerald: '#10b981',
  },
  motion: {
    durationInstant: 160,
    durationFast: 300,
    durationNormal: 700,
    easeOut: [0.16, 1, 0.3, 1] as const,
    stagger: 0.06,
    scrub: 0.6,
    tiltMax: 6,
  },
} as const
