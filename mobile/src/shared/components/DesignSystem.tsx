/**
 * Mwizerwa AI — Calm glass design system.
 * Navy + beige · glassmorphism · Clash Display for all text · light/dark aware.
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
import { useAppTheme } from '../theme/ThemeProvider.tsx';
import { moodEmoji } from '../theme/moodEmojis.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  FONT_FAMILIES,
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
  readonly trailingActions?: ReadonlyArray<{
    readonly icon: MwizerwaIconName;
    readonly onPress: () => void;
    readonly accessibilityLabel: string;
  }>;
  readonly scrollable?: boolean;
  readonly compact?: boolean;
  readonly footer?: ReactNode;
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
  trailingActions,
  scrollable = true,
  compact = false,
  footer,
  children,
}) => {
  const theme = useAppTheme();
  const actions =
    trailingActions ??
    (rightActionIcon && onPressRightAction
      ? [
          {
            icon: rightActionIcon,
            onPress: onPressRightAction,
            accessibilityLabel: rightActionIcon,
          },
        ]
      : []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.canvas }]}>
      <View style={[styles.headerContainer, compact ? styles.headerContainerCompact : null]}>
        <View style={styles.topUtilityRow}>
          <View
            style={[
              styles.statusChip,
              { backgroundColor: theme.chipBg, borderColor: theme.chipBorder },
            ]}
          >
            <AppIcon name="shield-check" size={12} color={theme.chipText} />
            <Text style={[styles.statusChipText, { color: theme.textSecondary }]} numberOfLines={1}>
              {offlineBadgeLabel ?? 'Offline'}
            </Text>
          </View>

          <View style={styles.topUtilityRight}>
            {actions.map((action) => (
              <Pressable
                key={action.accessibilityLabel}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel}
                onPress={action.onPress}
                style={[
                  styles.iconCircleButton,
                  { backgroundColor: theme.chipBg, borderColor: theme.chipBorder },
                ]}
              >
                <AppIcon name={action.icon} size={16} color={theme.chipText} />
              </Pressable>
            ))}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${emergencyLabel} 114`}
              onPress={onPressEmergency114}
              style={[
                styles.emergencyPill,
                { backgroundColor: theme.chipBg, borderColor: theme.chipBorder },
              ]}
            >
              <AppIcon name="phone" size={12} color={theme.chipText} />
              <Text style={[styles.emergencyPillText, { color: theme.chipText }]}>114</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.titleBlock}>
          {overline ? (
            <Text style={[styles.overlineText, { color: theme.textSecondary }]} numberOfLines={1}>
              {overline}
            </Text>
          ) : null}
          <Text
            accessibilityRole="header"
            style={[
              compact ? styles.pageTitleCompact : styles.pageTitle,
              { color: theme.textPrimary },
            ]}
            numberOfLines={2}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.pageSubtitle, { color: theme.textSecondary }]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {scrollable ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.flexBody}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
};

/** Frosted beige glass — primary readable content surface */
export const GlassFocalCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.warmCard}>{children}</View>
);

/** Soft solid beige glass for readable content */
export const WarmSurfaceCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.warmCard}>{children}</View>
);

/** Soft translucent glass on navy — hero / emphasis only */
export const NavyFeatureCard: FC<{ children?: ReactNode }> = ({ children }) => (
  <View style={styles.heroGlassCard}>{children}</View>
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
  const resolved =
    variant === 'sage' ? 'warm' : variant === 'orange' ? 'outline' : variant;

  const bgStyle =
    resolved === 'warm'
      ? styles.btnWarm
      : resolved === 'outline'
        ? styles.btnOutline
        : styles.btnNavy;

  // navy = deep navy fill; warm = sand/beige fill; outline = ghost
  const usesNavyInk = resolved === 'warm' || resolved === 'outline';
  const textStyle = usesNavyInk ? styles.btnTextOnBeige : styles.btnTextOnNavy;
  const iconColor = usesNavyInk ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.warmBeige;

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
      {icon ? <AppIcon name={icon} size={15} color={iconColor} /> : null}
      <Text
        style={[textStyle, compact ? styles.btnTextCompact : null]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
};

export const SearchInputField: FC<{
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly placeholder: string;
}> = ({ value, onChangeText, placeholder }) => (
  <View style={styles.searchContainer}>
    <AppIcon name="search" size={15} color={BRAND_PALETTE.inkMuted} />
    <TextInput
      accessibilityRole="search"
      accessibilityLabel={placeholder}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={BRAND_PALETTE.inkMuted}
      style={styles.searchInput}
    />
  </View>
);

export const MoodBadge: FC<{
  readonly mood: SentimentLabel | null;
  readonly label: string;
  readonly isMock?: boolean;
}> = ({ mood, label, isMock }) => {
  const tone = mood ?? 'neutral';
  return (
    <View style={styles.moodBadge}>
      <Text style={styles.moodEmoji}>{moodEmoji(tone)}</Text>
      <Text style={styles.moodBadgeText} numberOfLines={1}>
        {label}
        {isMock ? '' : ''}
      </Text>
    </View>
  );
};

/** Clear selected / unselected control for language, theme, filters, tabs. */
export const SelectableChip: FC<{
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
  readonly showCheck?: boolean;
}> = ({ label, selected, onPress, showCheck = true }) => {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.selectableChip,
        {
          backgroundColor: selected ? theme.selectedBg : theme.unselectedBg,
          borderColor: selected ? theme.selectedBorder : theme.unselectedBorder,
        },
      ]}
    >
      {selected && showCheck ? (
        <AppIcon name="check" size={13} color={theme.selectedText} />
      ) : null}
      <Text
        style={[
          styles.selectableChipText,
          {
            color: selected ? theme.selectedText : theme.unselectedText,
            fontFamily: selected ? FONT_FAMILIES.displaySemibold : FONT_FAMILIES.displayMedium,
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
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
      <AppIcon name={icon} size={22} color={BRAND_PALETTE.deepNavy} />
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

export const NonClinicalBanner: FC<{ readonly message: string }> = ({ message }) => {
  const theme = useAppTheme();
  return (
    <View
      accessibilityRole="summary"
      style={[
        styles.disclaimerBox,
        { backgroundColor: theme.chipBg, borderColor: theme.chipBorder },
      ]}
    >
      <AppIcon name="shield-check" size={14} color={theme.chipText} />
      <Text style={[styles.disclaimerText, { color: theme.textSecondary }]}>{message}</Text>
    </View>
  );
};

export const ErrorRecoveryBanner: FC<{
  readonly message: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
}> = ({ message, retryLabel, onRetry }) => {
  const theme = useAppTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.errorBanner,
        { backgroundColor: theme.chipBg, borderColor: theme.chipBorder },
      ]}
    >
      <Text style={[styles.errorBannerText, { color: theme.textPrimary }]}>{message}</Text>
      {retryLabel && onRetry ? (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retryChip}>
          <Text style={styles.retryChipText}>{retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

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
          <AppIcon name="phone" size={18} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.modalHotLineNumber}>114</Text>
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
            variant="navy"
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
    backgroundColor: SEMANTIC_COLORS.background.canvas,
  },
  headerContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  headerContainerCompact: {
    paddingBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  flexBody: {
    flex: 1,
    minHeight: 0,
  },
  topUtilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  topUtilityRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flexShrink: 0,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '48%',
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.glassLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.pill,
  },
  statusChipText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: SEMANTIC_COLORS.text.secondary,
    flexShrink: 1,
  },
  iconCircleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.glassLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.muted,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.pill,
  },
  emergencyPillText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontFamily: FONT_FAMILIES.displaySemibold,
    color: BRAND_PALETTE.warmBeige,
  },
  titleBlock: {
    gap: 4,
  },
  overlineText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: SEMANTIC_COLORS.text.secondary,
    textTransform: 'uppercase',
  },
  pageTitle: {
    ...TYPOGRAPHY_SCALE.pageHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  pageTitleCompact: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  pageSubtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: SEMANTIC_COLORS.text.secondary,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 120,
    gap: SPACING.lg,
  },
  warmCard: {
    ...SELECTIVE_GLASS_SURFACES.solidGlass,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  glassFocalCard: {
    ...SELECTIVE_GLASS_SURFACES.focalDashboardPanel,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  heroGlassCard: {
    backgroundColor: 'rgba(245, 240, 232, 0.16)',
    borderColor: 'rgba(245, 240, 232, 0.28)',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    gap: SPACING.md,
    ...SHADOWS.subtle,
  },
  outlinedCard: {
    ...SELECTIVE_GLASS_SURFACES.solidGlass,
    borderRadius: BORDER_RADIUS.lg,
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
    maxWidth: '100%',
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
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.18)',
  },
  btnEnabled: {
    opacity: 1,
  },
  btnDisabled: {
    opacity: 0.42,
  },
  btnTextOnBeige: {
    ...TYPOGRAPHY_SCALE.button,
    color: BRAND_PALETTE.deepNavy,
  },
  btnTextOnNavy: {
    ...TYPOGRAPHY_SCALE.button,
    color: BRAND_PALETTE.warmBeige,
  },
  btnTextCompact: {
    ...TYPOGRAPHY_SCALE.label,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(245, 240, 232, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(245, 240, 232, 0.55)',
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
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
    maxWidth: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: BRAND_PALETTE.sandMuted,
  },
  moodEmoji: {
    fontSize: 15,
  },
  moodBadgeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    flexShrink: 1,
  },
  selectableChip: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
  },
  selectableChipText: {
    ...TYPOGRAPHY_SCALE.label,
    flexShrink: 1,
  },
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    backgroundColor: 'rgba(245, 240, 232, 0.94)',
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: 'rgba(245, 240, 232, 0.55)',
    gap: SPACING.sm,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: BRAND_PALETTE.sandMuted,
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
    color: BRAND_PALETTE.inkMuted,
    textAlign: 'center',
  },
  emptyActionWrap: {
    marginTop: SPACING.sm,
    width: '100%',
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: SEMANTIC_COLORS.background.glassOverlay,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.glassLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  disclaimerText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: SEMANTIC_COLORS.text.secondary,
    flex: 1,
  },
  errorBanner: {
    backgroundColor: 'rgba(245, 240, 232, 0.16)',
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.muted,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  errorBannerText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.warmBeige,
    flex: 1,
  },
  retryChip: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
  },
  retryChipText: {
    ...TYPOGRAPHY_SCALE.caption,
    fontFamily: FONT_FAMILIES.displaySemibold,
    color: BRAND_PALETTE.deepNavy,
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
    padding: SPACING.xl,
    zIndex: 40,
  },
  modalSurface: {
    ...SELECTIVE_GLASS_SURFACES.modalCard,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 420,
    gap: SPACING.md,
  },
  modalHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.xs,
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  modalHotLineNumber: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontFamily: FONT_FAMILIES.displayBold,
    color: BRAND_PALETTE.deepNavy,
  },
  modalTitle: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  modalBody: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.inkMuted,
  },
  fallbackNoticeBox: {
    backgroundColor: BRAND_PALETTE.sandMuted,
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
