/**
 * Mwizerwa AI — Reusable Design System Components (Section 8).
 *
 * Uses strictly the 6 supplied brand colors:
 * - Off White:   #F8F7F4 (Primary canvas)
 * - Deep Navy:   #0A2239 (Primary text, navigation, core actions)
 * - Warm Beige:  #E6DDD2 (Warm secondary surfaces)
 * - Sage Green:  #6BAF7B (Positive & wellness states)
 * - Soft Orange: #F2994A (Gentle attention & emergency 114 emphasis)
 * - Cool Gray:   #94A3B8 (Secondary metadata & borders)
 */

import type { FC, ReactNode } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SELECTIVE_GLASS_SURFACES,
  SEMANTIC_COLORS,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../theme/tokens.ts';

export interface ScreenContainerProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly emergencyLabel: string;
  readonly onPressEmergency114: () => void;
  readonly offlineBadgeLabel?: string;
  readonly children?: ReactNode;
}

export const ScreenContainer: FC<ScreenContainerProps> = ({
  title,
  subtitle,
  emergencyLabel,
  onPressEmergency114,
  offlineBadgeLabel,
  children,
}) => (
  <SafeAreaView style={styles.safeArea}>
    <View style={styles.headerRow}>
      <View style={styles.headerTitles}>
        <Text accessibilityRole="header" style={styles.pageTitle}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${emergencyLabel} Rwanda Mental Health Helpline 114`}
        onPress={onPressEmergency114}
        style={styles.emergencyPill}
      >
        <Text style={styles.emergencyPillText}>{emergencyLabel}</Text>
      </Pressable>
    </View>
    {offlineBadgeLabel ? (
      <View style={styles.offlineBanner}>
        <Text style={styles.offlineBannerText}>{offlineBadgeLabel}</Text>
      </View>
    ) : null}
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  </SafeAreaView>
);

export const WarmSurfaceCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.warmCard}>{children}</View>
);

export const GlassFocalCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.glassFocalCard}>{children}</View>
);

export interface PrimaryButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: 'navy' | 'warm' | 'sage' | 'orange';
  readonly disabled?: boolean;
}

export const PrimaryButton: FC<PrimaryButtonProps> = ({
  label,
  onPress,
  variant = 'navy',
  disabled = false,
}) => {
  const bgStyle =
    variant === 'warm'
      ? styles.btnWarm
      : variant === 'sage'
        ? styles.btnSage
        : variant === 'orange'
          ? styles.btnOrange
          : styles.btnNavy;
  const textStyle = variant === 'navy' ? styles.btnTextLight : styles.btnTextNavy;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.btnBase, bgStyle, disabled ? styles.btnDisabled : styles.btnEnabled]}
    >
      <Text style={textStyle}>{label}</Text>
    </Pressable>
  );
};

export const MoodBadge: FC<{
  readonly mood: SentimentLabel | null;
  readonly label: string;
  readonly isMock?: boolean;
}> = ({ mood, label, isMock }) => {
  const badgeBg =
    mood === 'positive'
      ? SEMANTIC_COLORS.mood.positive
      : mood === 'negative'
        ? SEMANTIC_COLORS.mood.negative
        : SEMANTIC_COLORS.mood.neutral;

  return (
    <View style={[styles.moodBadge, { backgroundColor: badgeBg }]}>
      <Text style={styles.moodBadgeText}>
        {label}
        {isMock ? ' • Mock' : ''}
      </Text>
    </View>
  );
};

export const NonClinicalBanner: FC<{ readonly message: string }> = ({ message }) => (
  <View accessibilityRole="summary" style={styles.disclaimerBox}>
    <Text style={styles.disclaimerText}>{message}</Text>
  </View>
);

export const ErrorRecoveryBanner: FC<{
  readonly message: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
}> = ({ message, retryLabel, onRetry }) => (
  <View accessibilityRole="alert" style={styles.errorBanner}>
    <Text style={styles.errorBannerText}>{message}</Text>
    {retryLabel && onRetry ? (
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retryChip}>
        <Text style={styles.retryChipText}>{retryLabel}</Text>
      </Pressable>
    ) : null}
  </View>
);

export const Emergency114ConfirmationModal: FC<{
  readonly visible: boolean;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly onConfirmCall: () => void;
  readonly onCancel: () => void;
}> = ({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirmCall,
  onCancel,
}) => {
  if (!visible) {
    return null;
  }
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.modalSurface}>
        <Text accessibilityRole="header" style={styles.modalTitle}>
          {title}
        </Text>
        <Text style={styles.modalBody}>{description}</Text>
        <View style={styles.modalActions}>
          <PrimaryButton label={confirmLabel} onPress={onConfirmCall} variant="orange" />
          <PrimaryButton label={cancelLabel} onPress={onCancel} variant="warm" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.offWhite,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerTitles: {
    flex: 1,
    paddingRight: SPACING.md,
  },
  pageTitle: {
    ...TYPOGRAPHY_SCALE.pageHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  pageSubtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.coolGray,
    marginTop: SPACING.xs,
  },
  emergencyPill: {
    backgroundColor: BRAND_PALETTE.softOrange,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.pill,
  },
  emergencyPillText: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  offlineBanner: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  offlineBannerText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl,
    gap: SPACING.md,
  },
  warmCard: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  glassFocalCard: {
    ...SELECTIVE_GLASS_SURFACES.focalDashboardPanel,
    padding: SPACING.lg,
  },
  btnBase: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnNavy: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  btnWarm: {
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  btnSage: {
    backgroundColor: BRAND_PALETTE.sageGreen,
  },
  btnOrange: {
    backgroundColor: BRAND_PALETTE.softOrange,
  },
  btnEnabled: {
    opacity: 1,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnTextLight: {
    ...TYPOGRAPHY_SCALE.button,
    color: BRAND_PALETTE.offWhite,
  },
  btnTextNavy: {
    ...TYPOGRAPHY_SCALE.button,
    color: BRAND_PALETTE.deepNavy,
  },
  moodBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
  },
  moodBadgeText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '600',
  },
  disclaimerBox: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderLeftWidth: 4,
    borderColor: BRAND_PALETTE.deepNavy,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  disclaimerText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
  },
  errorBanner: {
    backgroundColor: BRAND_PALETTE.softOrange,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorBannerText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.deepNavy,
    flex: 1,
  },
  retryChip: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
    marginLeft: SPACING.sm,
  },
  retryChipText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.offWhite,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: SEMANTIC_COLORS.background.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalSurface: {
    ...SELECTIVE_GLASS_SURFACES.modalCard,
    padding: SPACING.xl,
    width: '100%',
    gap: SPACING.md,
  },
  modalTitle: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  modalBody: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  modalActions: {
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
});
