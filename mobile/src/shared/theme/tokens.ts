/**
 * Mwizerwa AI — Brand Color System, Clash Display Typography Scale,
 * Selective Glassmorphism Tokens, and WCAG 2.1 Contrast Verification.
 *
 * Strictly adheres to Section 2 of the Redesign Specification:
 * - Deep Navy:   #0A2239 (Primary text, navigation, strong surfaces)
 * - Warm Beige:  #E6DDD2 (Warm surfaces and secondary panels)
 * - Sage Green:  #6BAF7B (Positive emotional indicators)
 * - Soft Orange: #F2994A (Attention and highlights)
 * - Cool Gray:   #94A3B8 (Secondary information)
 * - Off White:   #F8F7F4 (Main background)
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

export const colors = {
  navy: BRAND_PALETTE.deepNavy,
  beige: BRAND_PALETTE.warmBeige,
  sage: BRAND_PALETTE.sageGreen,
  orange: BRAND_PALETTE.softOrange,
  gray: BRAND_PALETTE.coolGray,
  offWhite: BRAND_PALETTE.offWhite,

  background: BRAND_PALETTE.offWhite,
  foreground: BRAND_PALETTE.deepNavy,
  surface: BRAND_PALETTE.offWhite,
  surfaceWarm: BRAND_PALETTE.warmBeige,
  surfaceDark: BRAND_PALETTE.deepNavy,
  accentPositive: BRAND_PALETTE.sageGreen,
  accentAttention: BRAND_PALETTE.softOrange,
  muted: BRAND_PALETTE.coolGray,
} as const;

export const SEMANTIC_COLORS = {
  background: {
    canvas: BRAND_PALETTE.offWhite,
    surfaceWarm: BRAND_PALETTE.warmBeige,
    surfaceElevated: '#FFFFFF',
    surfaceNavy: BRAND_PALETTE.deepNavy,
    glassOverlay: 'rgba(248, 247, 244, 0.90)',
    glassNavyOverlay: 'rgba(10, 34, 57, 0.92)',
    modalBackdrop: 'rgba(10, 34, 57, 0.58)',
    sageSubtle: 'rgba(107, 175, 123, 0.16)',
    orangeSubtle: 'rgba(242, 153, 74, 0.16)',
    beigeSubtle: 'rgba(230, 221, 210, 0.55)',
  },
  text: {
    primary: BRAND_PALETTE.deepNavy,
    onNavy: BRAND_PALETTE.offWhite,
    secondary: BRAND_PALETTE.coolGray,
    onAccentBadge: BRAND_PALETTE.deepNavy,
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
    glassLight: 'rgba(230, 221, 210, 0.85)',
  },
} as const;

export const FONT_FAMILIES = {
  displayBold: 'ClashDisplay-Bold',
  displaySemibold: 'ClashDisplay-Semibold',
  displayMedium: 'ClashDisplay-Medium',
  displayRegular: 'ClashDisplay-Regular',
  bodyFallback: 'ClashDisplay-Regular',
} as const;

export const TYPOGRAPHY_SCALE = {
  display: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '600' as const,
    letterSpacing: -0.6,
  },
  largeHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '600' as const,
    letterSpacing: -0.5,
  },
  pageHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  sectionHeading: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '500' as const,
    letterSpacing: -0.1,
  },
  bodyLarge: {
    fontFamily: FONT_FAMILIES.displayRegular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  body: {
    fontFamily: FONT_FAMILIES.displayRegular,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  secondary: {
    fontFamily: FONT_FAMILIES.displayRegular,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400' as const,
  },
  label: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500' as const,
    letterSpacing: 0.2,
  },
  caption: {
    fontFamily: FONT_FAMILIES.displayRegular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
  smallLabel: {
    fontFamily: FONT_FAMILIES.displayMedium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500' as const,
    letterSpacing: 0.5,
  },
  button: {
    fontFamily: FONT_FAMILIES.displaySemibold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.25,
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
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  xxl: 36,
  pill: 999,
} as const;

export const SHADOWS = {
  subtle: {
    shadowColor: BRAND_PALETTE.deepNavy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  floating: {
    shadowColor: BRAND_PALETTE.deepNavy,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
} as const;

/**
 * Selective glassmorphism surfaces used ONLY for:
 * 1. Floating navigation bar
 * 2. Modal overlays & bottom sheets
 * 3. Contextual floating controls
 * 4. Selected focal dashboard hero panel
 */
export const SELECTIVE_GLASS_SURFACES = {
  floatingNav: {
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderColor: BRAND_PALETTE.warmBeige,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.floating,
  },
  modalCard: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderColor: BRAND_PALETTE.warmBeige,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.floating,
  },
  focalDashboardPanel: {
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderColor: BRAND_PALETTE.warmBeige,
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
