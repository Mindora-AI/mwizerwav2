/**
 * Mwizerwa AI — Premium Futuristic Editorial Design System (Section 2.4).
 *
 * Uses strictly the 6 supplied Mwizerwa brand colors:
 * - Off White:   #F8F7F4 (Main background)
 * - Deep Navy:   #0A2239 (Primary text, navigation, strong surfaces)
 * - Warm Beige:  #E6DDD2 (Warm surfaces and secondary panels)
 * - Sage Green:  #6BAF7B (Positive emotional indicators)
 * - Soft Orange: #F2994A (Attention and highlights)
 * - Cool Gray:   #94A3B8 (Secondary information)
 */

import type { FC, ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SELECTIVE_GLASS_SURFACES,
  SEMANTIC_COLORS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../theme/tokens.ts';
import { AppIcon, type MwizerwaIconName } from './IconSystem.tsx';

export interface ScreenContainerProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly overline?: string;
  readonly emergencyLabel: string;
  readonly onPressEmergency114: () => void;
  readonly offlineBadgeLabel?: string;
  readonly rightActionIcon?: MwizerwaIconName;
  readonly onPressRightAction?: () => void;
  readonly children?: ReactNode;
}

export const ScreenContainer: FC<ScreenContainerProps> = ({
  title,
  subtitle,
  overline,
  emergencyLabel,
  onPressEmergency114,
  offlineBadgeLabel,
  rightActionIcon,
  onPressRightAction,
  children,
}) => (
  <SafeAreaView style={styles.safeArea}>
    <View style={styles.headerContainer}>
      <View style={styles.topUtilityRow}>
        <View style={styles.statusChip}>
          <AppIcon name="shield-check" size={13} color={BRAND_PALETTE.sageGreen} />
          <Text style={styles.statusChipText}>
            {offlineBadgeLabel ?? 'SQLCipher Vault'}
          </Text>
        </View>

        <View style={styles.topUtilityRight}>
          {rightActionIcon && onPressRightAction ? (
            <Pressable
              accessibilityRole="button"
              onPress={onPressRightAction}
              style={styles.iconCircleButton}
            >
              <AppIcon name={rightActionIcon} size={17} color={BRAND_PALETTE.deepNavy} />
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${emergencyLabel} Rwanda Mental Health Helpline 114`}
            onPress={onPressEmergency114}
            style={styles.emergencyPill}
          >
            <AppIcon name="phone" size={13} color={BRAND_PALETTE.deepNavy} />
            <Text style={styles.emergencyPillText}>{emergencyLabel}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.titleBlock}>
        {overline ? <Text style={styles.overlineText}>{overline}</Text> : null}
        <Text accessibilityRole="header" style={styles.pageTitle}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>

    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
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

export const NavyFeatureCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.navyCard}>{children}</View>
);

export const OutlinedEditorialCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.outlinedCard}>{children}</View>
);

export interface PrimaryButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: 'navy' | 'warm' | 'sage' | 'orange' | 'outline';
  readonly icon?: MwizerwaIconName;
  readonly disabled?: boolean;
  readonly compact?: boolean;
}

export const PrimaryButton: FC<PrimaryButtonProps> = ({
  label,
  onPress,
  variant = 'navy',
  icon,
  disabled = false,
  compact = false,
}) => {
  const bgStyle =
    variant === 'warm'
      ? styles.btnWarm
      : variant === 'sage'
        ? styles.btnSage
        : variant === 'orange'
          ? styles.btnOrange
          : variant === 'outline'
            ? styles.btnOutline
            : styles.btnNavy;

  const isLightText = variant === 'navy';
  const textStyle = isLightText ? styles.btnTextLight : styles.btnTextNavy;
  const iconColor = isLightText ? BRAND_PALETTE.offWhite : BRAND_PALETTE.deepNavy;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.btnBase,
        compact ? styles.btnCompact : null,
        bgStyle,
        disabled ? styles.btnDisabled : styles.btnEnabled,
      ]}
    >
      {icon ? <AppIcon name={icon} size={16} color={iconColor} /> : null}
      <Text style={[textStyle, compact ? styles.btnTextCompact : null]}>{label}</Text>
    </Pressable>
  );
};

export const SearchInputField: FC<{
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly placeholder: string;
}> = ({ value, onChangeText, placeholder }) => (
  <View style={styles.searchContainer}>
    <AppIcon name="search" size={16} color={BRAND_PALETTE.coolGray} />
    <TextInput
      accessibilityRole="search"
      accessibilityLabel={placeholder}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={BRAND_PALETTE.coolGray}
      style={styles.searchInput}
    />
  </View>
);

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

  const iconName: MwizerwaIconName =
    mood === 'positive'
      ? 'mood-calm'
      : mood === 'negative'
        ? 'mood-heavy'
        : 'mood-steady';

  return (
    <View style={[styles.moodBadge, { backgroundColor: badgeBg }]}>
      <AppIcon name={iconName} size={13} color={BRAND_PALETTE.deepNavy} />
      <Text style={styles.moodBadgeText}>
        {label}
        {isMock ? ' • Mock' : ''}
      </Text>
    </View>
  );
};

export const EditorialEmptyState: FC<{
  readonly icon: MwizerwaIconName;
  readonly title: string;
  readonly description: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <View style={styles.emptyStateBox}>
    <View style={styles.emptyIconCircle}>
      <AppIcon name={icon} size={24} color={BRAND_PALETTE.deepNavy} />
    </View>
    <Text style={styles.emptyStateTitle}>{title}</Text>
    <Text style={styles.emptyStateBody}>{description}</Text>
    {actionLabel && onAction ? (
      <View style={styles.emptyActionWrap}>
        <PrimaryButton label={actionLabel} icon="plus" variant="navy" onPress={onAction} />
      </View>
    ) : null}
  </View>
);

export const NonClinicalBanner: FC<{ readonly message: string }> = ({ message }) => (
  <View accessibilityRole="summary" style={styles.disclaimerBox}>
    <AppIcon name="shield-check" size={16} color={BRAND_PALETTE.deepNavy} />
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
  readonly fallbackMessage?: string | null;
  readonly onConfirmCall: () => void;
  readonly onCancel: () => void;
}> = ({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel,
  fallbackMessage,
  onConfirmCall,
  onCancel,
}) => {
  if (!visible) {
    return null;
  }
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.modalSurface}>
        <View style={styles.modalHeaderBadge}>
          <AppIcon name="phone" size={20} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.modalHotLineNumber}>114 • RWANDA RBC HELPLINE</Text>
        </View>
        <Text accessibilityRole="header" style={styles.modalTitle}>
          {title}
        </Text>
        <Text style={styles.modalBody}>{description}</Text>
        {fallbackMessage ? (
          <View style={styles.fallbackNoticeBox}>
            <Text style={styles.fallbackNoticeText}>{fallbackMessage}</Text>
          </View>
        ) : null}
        <View style={styles.modalActions}>
          <PrimaryButton
            label={confirmLabel}
            icon="phone"
            onPress={onConfirmCall}
            variant="orange"
          />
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
  headerContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  topUtilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topUtilityRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  statusChipText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  iconCircleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BRAND_PALETTE.softOrange,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.pill,
  },
  emergencyPillText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '700',
  },
  titleBlock: {
    marginTop: 2,
  },
  overlineText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.coolGray,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  pageTitle: {
    ...TYPOGRAPHY_SCALE.pageHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  pageSubtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.coolGray,
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 112,
    gap: SPACING.md,
  },
  warmCard: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  glassFocalCard: {
    ...SELECTIVE_GLASS_SURFACES.focalDashboardPanel,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  navyCard: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  outlinedCard: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  btnBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: 13,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  btnCompact: {
    paddingVertical: 9,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.pill,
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
  btnOutline: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderWidth: 1.5,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  btnEnabled: {
    opacity: 1,
  },
  btnDisabled: {
    opacity: 0.48,
  },
  btnTextLight: {
    ...TYPOGRAPHY_SCALE.button,
    color: BRAND_PALETTE.offWhite,
  },
  btnTextNavy: {
    ...TYPOGRAPHY_SCALE.button,
    color: BRAND_PALETTE.deepNavy,
  },
  btnTextCompact: {
    ...TYPOGRAPHY_SCALE.label,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: BRAND_PALETTE.offWhite,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
    padding: 0,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  moodBadgeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '600',
  },
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    backgroundColor: BRAND_PALETTE.offWhite,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
    gap: SPACING.sm,
  },
  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyStateTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    textAlign: 'center',
  },
  emptyStateBody: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.coolGray,
    textAlign: 'center',
  },
  emptyActionWrap: {
    marginTop: SPACING.sm,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderLeftWidth: 3,
    borderColor: BRAND_PALETTE.deepNavy,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  disclaimerText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
    flex: 1,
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
  modalHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.xs,
    backgroundColor: BRAND_PALETTE.softOrange,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  modalHotLineNumber: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '700',
  },
  modalTitle: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  modalBody: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  fallbackNoticeBox: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  fallbackNoticeText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.deepNavy,
  },
  modalActions: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
