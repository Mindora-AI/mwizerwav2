/**
 * Calm home — soft navy space, glass panels, quiet actions.
 */

import { useState, type JSX } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { isConversationJournalEntry } from '../../src/features/conversation/conversationService.ts';
import { calculateMoodAnalytics } from '../../src/features/mood-tracking/moodAnalyticsService.ts';
import {
  formatLocalizedDate,
  type SupportedLanguage,
} from '../../src/localization/index.ts';
import type { SentimentLabel } from '../../src/services/ai/sentimentAnalyzer.ts';
import {
  EditorialEmptyState,
  Emergency114ConfirmationModal,
  GlassFocalCard,
  MoodBadge,
  NavyFeatureCard,
  OutlinedEditorialCard,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon, type MwizerwaIconName } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SEMANTIC_COLORS,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

function getTimeAwareGreeting(lang: SupportedLanguage, hour: number = new Date().getHours()): {
  readonly greeting: string;
  readonly subtext: string;
  readonly checkInPrompt: string;
} {
  const isMorning = hour >= 5 && hour < 12;
  const isAfternoon = hour >= 12 && hour < 18;

  if (lang === 'rw') {
    return {
      greeting: isMorning ? 'Mwaramutse.' : isAfternoon ? 'Mwiriwe.' : 'Ijoro ryiza.',
      subtext: 'Fata akanya gato.',
      checkInPrompt: 'Wiyumva ute?',
    };
  }
  if (lang === 'fr') {
    return {
      greeting: isMorning ? 'Bonjour.' : isAfternoon ? 'Bon après-midi.' : 'Bonsoir.',
      subtext: 'Un moment pour vous.',
      checkInPrompt: 'Comment vous sentez-vous ?',
    };
  }
  return {
    greeting: isMorning ? 'Good morning.' : isAfternoon ? 'Good afternoon.' : 'Good evening.',
    subtext: 'A quiet moment for yourself.',
    checkInPrompt: 'How are you feeling?',
  };
}

export default function HomeDashboardScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);
  const [fallbackDialerMessage, setFallbackDialerMessage] = useState<string | null>(null);

  const lang = state.language;
  const headerCopy = getTimeAwareGreeting(lang);
  const todayFormatted = formatLocalizedDate(new Date().toISOString(), lang);

  const analytics = calculateMoodAnalytics({
    entries: state.entries,
    period: 'weekly',
    language: lang,
  });

  const handleOpenEmergency = (): void => {
    setFallbackDialerMessage(null);
    store.emergencyService.requestEmergencyCall();
    setEmergencyModalVisible(true);
  };

  const handleConfirmEmergencyCall = async (): Promise<void> => {
    const outcome = await store.emergencyService.confirmAndOpenDialer(true, lang);
    if (outcome.status === 'fallback_screen_displayed' && outcome.fallbackInstructions) {
      setFallbackDialerMessage(outcome.fallbackInstructions.body);
      return;
    }
    setEmergencyModalVisible(false);
  };

  const moodOptions: ReadonlyArray<{
    readonly value: SentimentLabel;
    readonly label: string;
    readonly icon: MwizerwaIconName;
  }> = [
    {
      value: 'positive',
      label: dict.journaling.moodPositive,
      icon: 'mood-calm',
    },
    {
      value: 'neutral',
      label: dict.journaling.moodNeutral,
      icon: 'mood-steady',
    },
    {
      value: 'negative',
      label: dict.journaling.moodNegative,
      icon: 'mood-heavy',
    },
  ];

  return (
    <ScreenContainer
      overline={todayFormatted}
      title={headerCopy.greeting}
      subtitle={headerCopy.subtext}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={handleOpenEmergency}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
      trailingActions={[
        {
          icon: 'sliders',
          accessibilityLabel: dict.navigation.settings,
          onPress: () => router.push('/(main)/settings'),
        },
        {
          icon: 'lock',
          accessibilityLabel: dict.auth.lockedTitle,
          onPress: () => {
            store.setSessionLocked(true);
            router.replace('/authentication/lock');
          },
        },
      ]}
    >
      <GlassFocalCard>
        <Text style={styles.checkInHeadline}>{headerCopy.checkInPrompt}</Text>
        <View style={styles.moodSelectorRow}>
          {moodOptions.map((opt) => {
            const isSelected = state.todayQuickMood === opt.value;
            return (
              <Pressable
                key={opt.value}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={opt.label}
                onPress={() => {
                  store.setTodayQuickMood(isSelected ? null : opt.value);
                }}
                style={[styles.moodOptionTile, isSelected ? styles.moodOptionTileActive : null]}
              >
                <AppIcon
                  name={opt.icon}
                  size={22}
                  color={isSelected ? BRAND_PALETTE.warmBeige : BRAND_PALETTE.deepNavy}
                />
                <Text
                  style={[
                    styles.moodOptionLabel,
                    isSelected ? styles.moodOptionLabelActive : null,
                  ]}
                  numberOfLines={1}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlassFocalCard>

      <NavyFeatureCard>
        <Text style={styles.heroTitle}>{dict.conversation.startCheckIn}</Text>
        <Text style={styles.heroSubtitle}>{dict.conversation.startCheckInBody}</Text>
        <PrimaryButton
          label={dict.navigation.conversation}
          icon="message"
          variant="warm"
          onPress={() => router.push('/(main)/conversation')}
        />
      </NavyFeatureCard>

      <View style={styles.actionGrid}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/journal')}
          style={styles.actionTile}
        >
          <AppIcon name="notebook" size={18} color={BRAND_PALETTE.warmBeige} />
          <Text style={styles.actionTitle}>{dict.navigation.journal}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/resources')}
          style={styles.actionTile}
        >
          <AppIcon name="wind" size={18} color={BRAND_PALETTE.warmBeige} />
          <Text style={styles.actionTitle}>{dict.navigation.resources}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/insights')}
          style={styles.actionTile}
        >
          <AppIcon name="chart-line" size={18} color={BRAND_PALETTE.warmBeige} />
          <Text style={styles.actionTitle}>{dict.navigation.insights}</Text>
        </Pressable>
      </View>

      <View style={styles.actionGrid}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/community')}
          style={styles.actionTile}
        >
          <AppIcon name="users" size={18} color={BRAND_PALETTE.warmBeige} />
          <Text style={styles.actionTitle}>{dict.navigation.community}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: '/(main)/resources',
              params: { section: 'therapists' },
            })
          }
          style={styles.actionTile}
        >
          <AppIcon name="user-round" size={18} color={BRAND_PALETTE.warmBeige} />
          <Text style={styles.actionTitle}>{dict.navigation.therapists}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/journal')}
          style={styles.actionTile}
        >
          <AppIcon name="waveform" size={18} color={BRAND_PALETTE.warmBeige} />
          <Text style={styles.actionTitle}>{dict.voiceJournal.screenTitle}</Text>
        </Pressable>
      </View>

      <OutlinedEditorialCard>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.cardHeadingLight}>{dict.insights.distributionHeading}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(main)/insights')}
            hitSlop={8}
          >
            <AppIcon name="chevron-right" size={16} color={BRAND_PALETTE.deepNavy} />
          </Pressable>
        </View>

        {analytics.totalEntries === 0 ? (
          <EditorialEmptyState
            icon="chart-line"
            title={dict.journaling.emptyStateTitle}
            description={dict.journaling.emptyStateBody}
            actionLabel={dict.journaling.newEntryTitle}
            onAction={() => router.push('/(main)/journal')}
          />
        ) : (
          <View style={styles.overviewStatRow}>
            <View style={styles.overviewStatBox}>
              <Text style={styles.overviewStatNumber}>{analytics.totalEntries}</Text>
            </View>
            <View style={styles.overviewStatBox}>
              <Text style={styles.overviewStatNumber}>{analytics.distribution.positiveCount}</Text>
              <AppIcon name="mood-calm" size={14} color={BRAND_PALETTE.deepNavy} />
            </View>
            <View style={styles.overviewStatBox}>
              <Text style={styles.overviewStatNumber}>{analytics.distribution.neutralCount}</Text>
              <AppIcon name="mood-steady" size={14} color={BRAND_PALETTE.deepNavy} />
            </View>
            <View style={styles.overviewStatBox}>
              <Text style={styles.overviewStatNumber}>{analytics.distribution.negativeCount}</Text>
              <AppIcon name="mood-heavy" size={14} color={BRAND_PALETTE.deepNavy} />
            </View>
          </View>
        )}
      </OutlinedEditorialCard>

      {analytics.recentEntries.length > 0 ? (
        <WarmSurfaceCard>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardHeadingDark}>{dict.insights.activityHistoryHeading}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(main)/journal')}
              hitSlop={8}
            >
              <AppIcon name="chevron-right" size={16} color={BRAND_PALETTE.deepNavy} />
            </Pressable>
          </View>

          <View style={styles.timelineList}>
            {analytics.recentEntries.slice(0, 3).map((entry) => {
              const effectiveMood = entry.userMoodTag ?? entry.sentimentLabel;
              const moodText =
                effectiveMood === 'positive'
                  ? dict.journaling.moodPositive
                  : effectiveMood === 'negative'
                    ? dict.journaling.moodNegative
                    : dict.journaling.moodNeutral;

              return (
                <Pressable
                  key={entry.id}
                  accessibilityRole="button"
                  onPress={() => router.push('/(main)/journal')}
                  style={styles.timelineItem}
                >
                  <View style={styles.timelineIconCircle}>
                    <AppIcon
                      name={
                        isConversationJournalEntry(entry)
                          ? 'message'
                          : entry.entryType === 'voice'
                            ? 'waveform'
                            : 'notebook'
                      }
                      size={15}
                      color={BRAND_PALETTE.deepNavy}
                    />
                  </View>
                  <View style={styles.timelineTextCol}>
                    <Text style={styles.timelineTitle} numberOfLines={1}>
                      {entry.title || entry.content}
                    </Text>
                    <Text style={styles.timelineDate}>
                      {formatLocalizedDate(entry.createdAt, lang)}
                    </Text>
                  </View>
                  <MoodBadge mood={effectiveMood} label={moodText} />
                </Pressable>
              );
            })}
          </View>
        </WarmSurfaceCard>
      ) : null}

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        fallbackMessage={fallbackDialerMessage}
        onConfirmCall={() => {
          void handleConfirmEmergencyCall();
        }}
        onCancel={() => {
          store.emergencyService.cancelEmergencyCall();
          setEmergencyModalVisible(false);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  checkInHeadline: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  moodSelectorRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  moodOptionTile: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: 4,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
    backgroundColor: BRAND_PALETTE.sandMuted,
  },
  moodOptionTileActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  moodOptionLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    textAlign: 'center',
  },
  moodOptionLabelActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  heroTitle: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  heroSubtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: 'rgba(245, 240, 232, 0.62)',
  },
  actionGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionTile: {
    flex: 1,
    minWidth: 0,
    height: 96,
    backgroundColor: 'rgba(245, 240, 232, 0.10)',
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.glassLight,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    gap: 10,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  actionTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.warmBeige,
    minHeight: 36,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeadingLight: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    flex: 1,
    paddingRight: SPACING.sm,
  },
  cardHeadingDark: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    flex: 1,
    paddingRight: SPACING.sm,
  },
  overviewStatRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  overviewStatBox: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.sandMuted,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    gap: 2,
  },
  overviewStatNumber: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  timelineList: {
    gap: SPACING.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(10, 37, 64, 0.04)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  timelineIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: BRAND_PALETTE.sandMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  timelineTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  timelineDate: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
});
