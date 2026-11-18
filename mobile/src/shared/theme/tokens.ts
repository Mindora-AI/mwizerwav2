/**
 * Mwizerwa AI — Calm navy + beige design system.
 *
 * Foundation only:
 * - Deep Navy  #0A2540
 * - Warm Sand  #F5F0E8
 * Soft shade variations + frosted glass. No bright accents.
 *
 * Typography: Clash Display for all text (headings, body, labels, buttons).
 */

export const BRAND_PALETTE = {
  deepNavy: '#0A2540',
  warmBeige: '#F5F0E8',
  /** Soft white for contrast on navy */
  offWhite: '#FAF7F2',
  /** Slightly deeper sand for secondary fills */
  sandMuted: '#E8E1D6',
  /** Soft mid tone for secondary text on beige */
  inkMuted: '#5C6B7A',
  /** Soft mid tone for secondary text on navy */
  mist: 'rgba(245, 240, 232, 0.62)',
  /**
   * Compatibility aliases — remapped into the navy/beige system so existing
   * screens keep compiling without green/orange accents.
   */
  sageGreen: '#E8E1D6',
  softOrange: '#D9D0C3',
  coolGray: '#8A96A3',
} as const;

export type BrandColorHex = (typeof BRAND_PALETTE)[keyof typeof BRAND_PALETTE];

export const colors = {
  navy: BRAND_PALETTE.deepNavy,
  beige: BRAND_PALETTE.warmBeige,
  sage: BRAND_PALETTE.sandMuted,
  orange: BRAND_PALETTE.softOrange,
  gray: BRAND_PALETTE.coolGray,
  offWhite: BRAND_PALETTE.offWhite,

  background: BRAND_PALETTE.deepNavy,
  foreground: BRAND_PALETTE.warmBeige,
  surface: 'rgba(245, 240, 232, 0.12)',
  surfaceWarm: BRAND_PALETTE.warmBeige,
  surfaceDark: BRAND_PALETTE.deepNavy,
  accentPositive: BRAND_PALETTE.sandMuted,
  accentAttention: BRAND_PALETTE.softOrange,
  muted: BRAND_PALETTE.coolGray,
} as const;

export const SEMANTIC_COLORS = {
  background: {
    canvas: BRAND_PALETTE.deepNavy,
    canvasSoft: '#0D2D4A',
    surfaceWarm: BRAND_PALETTE.warmBeige,
    surfaceElevated: BRAND_PALETTE.offWhite,
    surfaceNavy: '#0C2C48',
    glassOverlay: 'rgba(245, 240, 232, 0.14)',
    glassStrong: 'rgba(245, 240, 232, 0.92)',
    glassNavyOverlay: 'rgba(10, 37, 64, 0.78)',
    modalBackdrop: 'rgba(7, 20, 36, 0.72)',
    sageSubtle: 'rgba(245, 240, 232, 0.18)',
    orangeSubtle: 'rgba(245, 240, 232, 0.22)',
    beigeSubtle: 'rgba(245, 240, 232, 0.10)',
  },
  text: {
    primary: BRAND_PALETTE.warmBeige,
    onNavy: BRAND_PALETTE.warmBeige,
    onBeige: BRAND_PALETTE.deepNavy,
    secondary: 'rgba(245, 240, 232, 0.58)',
    secondaryOnBeige: BRAND_PALETTE.inkMuted,
    onAccentBadge: BRAND_PALETTE.deepNavy,
  },
  mood: {
    /** Soft sand — readable on navy tracks and beige cards */
    positive: '#E8E1D6',
    /** Mid taupe for calm neutral tone */
    neutral: '#A89880',
    /** Soft slate blue, still within navy family */
    negative: '#5A738A',
  },
  action: {
    primaryBg: BRAND_PALETTE.warmBeige,
    primaryText: BRAND_PALETTE.deepNavy,
    secondaryBg: 'rgba(245, 240, 232, 0.14)',
    secondaryText: BRAND_PALETTE.warmBeige,
    emergencyBg: 'rgba(245, 240, 232, 0.16)',
    emergencyText: BRAND_PALETTE.warmBeige,
    wellnessBg: BRAND_PALETTE.sandMuted,
    wellnessText: BRAND_PALETTE.deepNavy,
  },
  border: {
    subtle: 'rgba(245, 240, 232, 0.18)',
    muted: 'rgba(245, 240, 232, 0.28)',
    focus: BRAND_PALETTE.warmBeige,
    attention: 'rgba(245, 240, 232, 0.4)',
    glassLight: 'rgba(245, 240, 232, 0.22)',
    onBeige: 'rgba(10, 37, 64, 0.08)',
  },
} as const;

export const FONT_FAMILIES = {
  displayBold: 'ClashDisplay-Bold',
  displaySemibold: 'ClashDisplay-Semibold',
  displayMedium: 'ClashDisplay-Medium',
  displayRegular: 'ClashDisplay-Regular',
  /** Sole body font — Clash Display Regular (no system fallbacks). */
  body: 'ClashDisplay-Regular',
  bodyFallback: 'ClashDisplay-Regular',
} as const;

export const TYPOGRAPHY_SCALE = {
  display: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.7,
  },
  largeHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  pageHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.35,
  },
  sectionHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.1,
  },
  bodyLarge: {
    fontFamily: FONT_FAMILIES.body,
    fontSize: 16,
    lineHeight: 25,
  },
  body: {
    fontFamily: FONT_FAMILIES.body,
    fontSize: 15,
    lineHeight: 23,
  },
  secondary: {
    fontFamily: FONT_FAMILIES.body,
    fontSize: 13,
    lineHeight: 19,
  },
  label: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.15,
  },
  caption: {
    fontFamily: FONT_FAMILIES.body,
    fontSize: 12,
    lineHeight: 16,
  },
  smallLabel: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
  button: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
} as const;

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const BORDER_RADIUS = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 28,
  xxl: 36,
  pill: 999,
} as const;

export const SHADOWS = {
  subtle: {
    shadowColor: '#020910',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 3,
  },
  floating: {
    shadowColor: '#020910',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 28,
    elevation: 8,
  },
} as const;

export const SELECTIVE_GLASS_SURFACES = {
  floatingNav: {
    backgroundColor: 'rgba(245, 240, 232, 0.12)',
    borderColor: 'rgba(245, 240, 232, 0.22)',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.floating,
  },
  modalCard: {
    backgroundColor: 'rgba(245, 240, 232, 0.94)',
    borderColor: 'rgba(245, 240, 232, 0.55)',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.floating,
  },
  focalDashboardPanel: {
    backgroundColor: 'rgba(245, 240, 232, 0.12)',
    borderColor: 'rgba(245, 240, 232, 0.2)',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.subtle,
  },
  solidGlass: {
    backgroundColor: 'rgba(245, 240, 232, 0.94)',
    borderColor: 'rgba(245, 240, 232, 0.55)',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.subtle,
  },
} as const;

function parseHexChannel(hex: string, offset: number): number {
  const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hexColor: string): number {
  const clean = hexColor.replace('#', '');
  if (clean.length !== 6) {
    throw new Error(`Invalid 6-digit hex color: ${hexColor}`);
  }
  const r = parseHexChannel(clean, 0);
  const g = parseHexChannel(clean, 2);
  const b = parseHexChannel(clean, 4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lum1 = getRelativeLuminance(foregroundHex);
  const lum2 = getRelativeLuminance(backgroundHex);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
}
