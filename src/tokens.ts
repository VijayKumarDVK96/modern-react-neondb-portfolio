/**
 * Design tokens — single source of truth for motion constants and palette.
 * Strictly aligned with landing-page-design skill (B4 & B7).
 */

export const tokens = {
  color: {
    textPrimary: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textTertiary: '#FFFFFF',
    textInverse: '#000000',
    surfaceMuted: '#131209',
    surfaceStrong: '#000000',
    surfaceCard: '#181818',
    surfaceAlt: '#1F1F1F',
    surfaceElevated: '#272727',
    borderControl: '#313131',
    accentPrimary: '#FFFFFF',
    accentCoral: '#F87171',
    accentAmber: '#F59E0B',
    accentCyan: '#FFFFFF',
    accentEmerald: '#22C55E',
  },
  motion: {
    durationInstant: 200,
    durationHover: 300,
    durationFast: 500,
    durationNormal: 700,
    easeOut: [0.22, 1, 0.36, 1] as const,
    stagger: 0.06,
    scrub: 0.6,
    tiltMax: 4,
  },
} as const
