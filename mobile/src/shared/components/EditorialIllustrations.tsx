/**
 * Mwizerwa AI — Custom Architectural & Editorial Illustrations (Section 3 & Section 4).
 *
 * Minimal, sophisticated geometric compositions using strictly the Mwizerwa brand palette
 * (#0A2239 Deep Navy, #E6DDD2 Warm Beige, #6BAF7B Sage Green, #F2994A Soft Orange, #94A3B8 Cool Gray, #F8F7F4 Off White).
 */

import type { FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../theme/tokens.ts';
import { AppIcon } from './IconSystem.tsx';

export type EditorialIllustrationVariant =
  | 'welcome-orbital'
  | 'express-journal'
  | 'mood-patterns'
  | 'privacy-vault'
  | 'human-support';

export const EditorialIllustration: FC<{
  readonly variant: EditorialIllustrationVariant;
}> = ({ variant }) => {
  switch (variant) {
    case 'welcome-orbital':
      return (
        <View style={styles.canvas}>
          <View style={styles.outerRing} />
          <View style={styles.middleRing} />
          <View style={styles.floatingWarmCardLeft}>
            <AppIcon name="waveform" size={18} color={BRAND_PALETTE.deepNavy} />
          </View>
          <View style={styles.floatingSageOrbRight}>
            <AppIcon name="mood-calm" size={20} color={BRAND_PALETTE.deepNavy} />
          </View>
          <View style={styles.navyCoreOrb}>
            <AppIcon name="sparkles" size={28} color={BRAND_PALETTE.offWhite} />
            <Text style={styles.coreMonogram}>MWIZERWA</Text>
          </View>
        </View>
      );

    case 'express-journal':
      return (
        <View style={styles.canvas}>
          <View style={styles.paperLayerBack} />
          <View style={styles.paperLayerMiddle} />
          <View style={styles.paperLayerFront}>
            <View style={styles.paperHeaderRow}>
              <View style={styles.sageDot} />
              <View style={styles.paperLineShort} />
            </View>
            <View style={styles.paperLineFull} />
            <View style={styles.paperLineMedium} />
            <View style={styles.waveformPill}>
              <AppIcon name="waveform" size={20} color={BRAND_PALETTE.offWhite} />
            </View>
          </View>
        </View>
      );

    case 'mood-patterns':
      return (
        <View style={styles.canvas}>
          <View style={styles.chartCardSurface}>
            <View style={styles.chartBarsContainer}>
              <View style={[styles.chartBar, { height: 34, backgroundColor: BRAND_PALETTE.warmBeige }]} />
              <View style={[styles.chartBar, { height: 58, backgroundColor: BRAND_PALETTE.sageGreen }]} />
              <View style={[styles.chartBar, { height: 46, backgroundColor: BRAND_PALETTE.warmBeige }]} />
              <View style={[styles.chartBar, { height: 78, backgroundColor: BRAND_PALETTE.sageGreen }]} />
              <View style={[styles.chartBar, { height: 52, backgroundColor: BRAND_PALETTE.softOrange }]} />
              <View style={[styles.chartBar, { height: 88, backgroundColor: BRAND_PALETTE.deepNavy }]} />
            </View>
            <View style={styles.chartFooterRow}>
              <View style={styles.sageDot} />
              <View style={styles.paperLineShort} />
            </View>
          </View>
        </View>
      );

    case 'privacy-vault':
      return (
        <View style={styles.canvas}>
          <View style={styles.outerRing} />
          <View style={styles.vaultShieldSurface}>
            <AppIcon name="shield-check" size={44} color={BRAND_PALETTE.offWhite} />
            <View style={styles.cipherTag}>
              <Text style={styles.cipherTagText}>AES-256 • SQLCIPHER</Text>
            </View>
          </View>
        </View>
      );

    case 'human-support':
      return (
        <View style={styles.canvas}>
          <View style={styles.connectionCircleLeft}>
            <AppIcon name="user-round" size={24} color={BRAND_PALETTE.deepNavy} />
          </View>
          <View style={styles.connectionCircleRight}>
            <AppIcon name="phone" size={22} color={BRAND_PALETTE.deepNavy} />
          </View>
          <View style={styles.connectionBridge}>
            <Text style={styles.bridgeLabel}>114 • RWANDA</Text>
          </View>
        </View>
      );
  }
};

const styles = StyleSheet.create({
  canvas: {
    width: '100%',
    height: 196,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  outerRing: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
    position: 'absolute',
  },
  middleRing: {
    width: 138,
    height: 138,
    borderRadius: 69,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.coolGray,
    opacity: 0.35,
    position: 'absolute',
  },
  navyCoreOrb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  coreMonogram: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.offWhite,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  floatingWarmCardLeft: {
    position: 'absolute',
    left: 36,
    top: 28,
    width: 46,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingSageOrbRight: {
    position: 'absolute',
    right: 36,
    bottom: 28,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BRAND_PALETTE.sageGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paperLayerBack: {
    width: 168,
    height: 124,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: BRAND_PALETTE.warmBeige,
    transform: [{ rotate: '-6deg' }],
    position: 'absolute',
  },
  paperLayerMiddle: {
    width: 168,
    height: 124,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: BRAND_PALETTE.deepNavy,
    opacity: 0.12,
    transform: [{ rotate: '4deg' }],
    position: 'absolute',
  },
  paperLayerFront: {
    width: 176,
    height: 132,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: BRAND_PALETTE.offWhite,
    borderWidth: 1.5,
    borderColor: BRAND_PALETTE.deepNavy,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  paperHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sageDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BRAND_PALETTE.sageGreen,
  },
  paperLineShort: {
    width: 64,
    height: 6,
    borderRadius: 3,
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  paperLineFull: {
    width: '92%',
    height: 6,
    borderRadius: 3,
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  paperLineMedium: {
    width: '68%',
    height: 6,
    borderRadius: 3,
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  waveformPill: {
    alignSelf: 'flex-end',
    backgroundColor: BRAND_PALETTE.deepNavy,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
  },
  chartCardSurface: {
    width: 196,
    height: 142,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: BRAND_PALETTE.offWhite,
    borderWidth: 1.5,
    borderColor: BRAND_PALETTE.warmBeige,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  chartBarsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 92,
    paddingHorizontal: SPACING.xs,
  },
  chartBar: {
    width: 18,
    borderRadius: 6,
  },
  chartFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  vaultShieldSurface: {
    width: 132,
    height: 132,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cipherTag: {
    backgroundColor: BRAND_PALETTE.sageGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.pill,
  },
  cipherTagText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    fontSize: 9,
  },
  connectionCircleLeft: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: BRAND_PALETTE.sageGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 44,
  },
  connectionCircleRight: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: BRAND_PALETTE.softOrange,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 44,
    position: 'absolute',
  },
  connectionBridge: {
    position: 'absolute',
    bottom: 22,
    backgroundColor: BRAND_PALETTE.deepNavy,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
  },
  bridgeLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.offWhite,
  },
});
