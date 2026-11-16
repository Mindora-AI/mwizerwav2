/**
 * Mwizerwa AI — Brand Color System, Clash Display Typography Scale,
 * Selective Glassmorphism Tokens, and WCAG 2.1 Contrast Verification.
 *
 * Strictly adheres to Section 8 of the specification:
 * - Deep Navy:   #0A2239 (Primary text, navigation, core actions)
 * - Warm Beige:  #E6DDD2 (Warm surfaces and panels)
 * - Sage Green:  #6BAF7B (Positive and wellness states)
 * - Soft Orange: #F2994A (Attention and gentle emphasis)
 * - Cool Gray:   #94A3B8 (Secondary information and borders)
 * - Off White:   #F8F7F4 (Primary background and canvas)
 */

export const BRAND_PALETTE = {
  deepNavy: '#0A2239',
  warmBeige: '#E6DDD2',
  sageGreen: '#6BAF7B',
  softOrange: '#F2994A',
  coolGray: '#94A3B8',
  offWhite: '#F8F7F4',
} as const;

export type BrandColorHex = (typeof BRAND_PALETTE)[keyof typeof BRAND_PALETTE];

export const SEMANTIC_COLORS = {
  background: {
    canvas: BRAND_PALETTE.offWhite,
    surfaceWarm: BRAND_PALETTE.warmBeige,
    surfaceNavy: BRAND_PALETTE.deepNavy,
    glassOverlay: 'rgba(248, 247, 244, 0.88)',
    modalBackdrop: 'rgba(10, 34, 57, 0.56)',
  },
  text: {
    primary: BRAND_PALETTE.deepNavy,
    onNavy: BRAND_PALETTE.offWhite,
    secondary: BRAND_PALETTE.coolGray,
    onAccentBadge: BRAND_PALETTE.deepNavy, // High-contrast AAA pairing on #6BAF7B and #F2994A
  },
  mood: {
    positive: BRAND_PALETTE.sageGreen,
    neutral: BRAND_PALETTE.warmBeige,
    negative: BRAND_PALETTE.softOrange,
  },
  action: {
    primaryBg: BRAND_PALETTE.deepNavy,
    primaryText: BRAND_PALETTE.offWhite,
    secondaryBg: BRAND_PALETTE.warmBeige,
    secondaryText: BRAND_PALETTE.deepNavy,
    emergencyBg: BRAND_PALETTE.softOrange,
    emergencyText: BRAND_PALETTE.deepNavy,
    wellnessBg: BRAND_PALETTE.sageGreen,
    wellnessText: BRAND_PALETTE.deepNavy,
  },
  border: {
    subtle: BRAND_PALETTE.warmBeige,
    muted: BRAND_PALETTE.coolGray,
    focus: BRAND_PALETTE.deepNavy,
    attention: BRAND_PALETTE.softOrange,
  },
} as const;

export const FONT_FAMILIES = {
  displayBold: 'ClashDisplay-Bold',
  displaySemibold: 'ClashDisplay-Semibold',
  displayMedium: 'ClashDisplay-Medium',
  displayRegular: 'ClashDisplay-Regular',
  bodyFallback: 'System',
} as const;

export const TYPOGRAPHY_SCALE = {
  display: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '600' as const,
    letterSpacing: -0.4,
  },
  pageHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  sectionHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '500' as const,
  },
  bodyLarge: {
    fontFamily: FONT_FAMILIES.bodyFallback,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  body: {
    fontFamily: FONT_FAMILIES.bodyFallback,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  secondary: {
    fontFamily: FONT_FAMILIES.bodyFallback,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  label: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500' as const,
    letterSpacing: 0.2,
  },
  caption: {
    fontFamily: FONT_FAMILIES.bodyFallback,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
  button: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const BORDER_RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/**
 * Selective glassmorphism surfaces used ONLY for:
 * 1. Floating navigation bar
 * 2. Modal overlays
 * 3. Contextual panels / voice floating controls
 * 4. Selected focal dashboard card
 */
export const SELECTIVE_GLASS_SURFACES = {
  floatingNav: {
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderColor: BRAND_PALETTE.warmBeige,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
  },
  modalCard: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderColor: BRAND_PALETTE.warmBeige,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.lg,
  },
  focalDashboardPanel: {
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderColor: BRAND_PALETTE.warmBeige,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.lg,
  },
} as const;

/**
 * Computes WCAG 2.1 relative luminance and contrast ratio between two hex colors
 * so accessibility contrast can be programmatically verified in tests.
 */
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
