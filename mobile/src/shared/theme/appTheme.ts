/**
 * Light & dark theme tokens grounded in navy + beige.
 * Dark ≈ current product look; light = soft beige canvas with navy accents.
 */

import { BRAND_PALETTE } from './tokens.ts';

export type AppThemeMode = 'light' | 'dark';

export interface AppThemeColors {
  readonly mode: AppThemeMode;
  readonly canvas: string;
  readonly canvasSoft: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textOnAccent: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly surfaceGlass: string;
  readonly surfaceGlassBorder: string;
  readonly heroGlass: string;
  readonly heroGlassBorder: string;
  readonly heroText: string;
  readonly heroTextSecondary: string;
  readonly chipBg: string;
  readonly chipBorder: string;
  readonly chipText: string;
  readonly selectedBg: string;
  readonly selectedBorder: string;
  readonly selectedText: string;
  readonly unselectedBg: string;
  readonly unselectedBorder: string;
  readonly unselectedText: string;
  readonly inputBg: string;
  readonly inputText: string;
  readonly inputPlaceholder: string;
  readonly tabBarBg: string;
  readonly tabBarBorder: string;
  readonly tabActive: string;
  readonly tabInactive: string;
  readonly modalBackdrop: string;
  readonly statusBarStyle: 'light' | 'dark';
}

export const DARK_THEME: AppThemeColors = {
  mode: 'dark',
  canvas: BRAND_PALETTE.deepNavy,
  canvasSoft: '#0D2D4A',
  textPrimary: BRAND_PALETTE.warmBeige,
  textSecondary: 'rgba(245, 240, 232, 0.62)',
  textOnAccent: BRAND_PALETTE.deepNavy,
  accent: BRAND_PALETTE.deepNavy,
  accentSoft: BRAND_PALETTE.sandMuted,
  surface: 'rgba(245, 240, 232, 0.94)',
  surfaceElevated: BRAND_PALETTE.offWhite,
  surfaceGlass: 'rgba(245, 240, 232, 0.94)',
  surfaceGlassBorder: 'rgba(245, 240, 232, 0.55)',
  heroGlass: 'rgba(245, 240, 232, 0.16)',
  heroGlassBorder: 'rgba(245, 240, 232, 0.28)',
  heroText: BRAND_PALETTE.warmBeige,
  heroTextSecondary: 'rgba(245, 240, 232, 0.62)',
  chipBg: 'rgba(245, 240, 232, 0.14)',
  chipBorder: 'rgba(245, 240, 232, 0.22)',
  chipText: BRAND_PALETTE.warmBeige,
  selectedBg: BRAND_PALETTE.deepNavy,
  selectedBorder: BRAND_PALETTE.deepNavy,
  selectedText: BRAND_PALETTE.warmBeige,
  unselectedBg: BRAND_PALETTE.sandMuted,
  unselectedBorder: 'rgba(10, 37, 64, 0.12)',
  unselectedText: BRAND_PALETTE.deepNavy,
  inputBg: BRAND_PALETTE.warmBeige,
  inputText: BRAND_PALETTE.deepNavy,
  inputPlaceholder: BRAND_PALETTE.inkMuted,
  tabBarBg: 'rgba(245, 240, 232, 0.12)',
  tabBarBorder: 'rgba(245, 240, 232, 0.22)',
  tabActive: BRAND_PALETTE.warmBeige,
  tabInactive: 'rgba(245, 240, 232, 0.42)',
  modalBackdrop: 'rgba(7, 20, 36, 0.72)',
  statusBarStyle: 'light',
};

export const LIGHT_THEME: AppThemeColors = {
  mode: 'light',
  canvas: BRAND_PALETTE.warmBeige,
  canvasSoft: '#EFE8DC',
  textPrimary: BRAND_PALETTE.deepNavy,
  textSecondary: BRAND_PALETTE.inkMuted,
  textOnAccent: BRAND_PALETTE.warmBeige,
  accent: BRAND_PALETTE.deepNavy,
  accentSoft: BRAND_PALETTE.sandMuted,
  surface: 'rgba(255, 252, 247, 0.92)',
  surfaceElevated: BRAND_PALETTE.offWhite,
  surfaceGlass: 'rgba(255, 252, 247, 0.88)',
  surfaceGlassBorder: 'rgba(10, 37, 64, 0.10)',
  heroGlass: 'rgba(10, 37, 64, 0.92)',
  heroGlassBorder: 'rgba(10, 37, 64, 0.16)',
  heroText: BRAND_PALETTE.warmBeige,
  heroTextSecondary: 'rgba(245, 240, 232, 0.70)',
  chipBg: 'rgba(10, 37, 64, 0.06)',
  chipBorder: 'rgba(10, 37, 64, 0.10)',
  chipText: BRAND_PALETTE.deepNavy,
  selectedBg: BRAND_PALETTE.deepNavy,
  selectedBorder: BRAND_PALETTE.deepNavy,
  selectedText: BRAND_PALETTE.warmBeige,
  unselectedBg: BRAND_PALETTE.offWhite,
  unselectedBorder: 'rgba(10, 37, 64, 0.12)',
  unselectedText: BRAND_PALETTE.deepNavy,
  inputBg: BRAND_PALETTE.offWhite,
  inputText: BRAND_PALETTE.deepNavy,
  inputPlaceholder: BRAND_PALETTE.inkMuted,
  tabBarBg: 'rgba(255, 252, 247, 0.94)',
  tabBarBorder: 'rgba(10, 37, 64, 0.10)',
  tabActive: BRAND_PALETTE.deepNavy,
  tabInactive: 'rgba(10, 37, 64, 0.38)',
  modalBackdrop: 'rgba(10, 37, 64, 0.45)',
  statusBarStyle: 'dark',
};

export function getThemeColors(mode: AppThemeMode): AppThemeColors {
  return mode === 'light' ? LIGHT_THEME : DARK_THEME;
}
