/**
 * Mwizerwa AI — Redesigned Home Dashboard (Section 5 — The Most Important Screen).
 *
 * Implements:
 * 5.1 Time-aware editorial greeting, current date, lock/profile action, and restrained 114 action
 * 5.2 Daily emotional check-in ("How are you feeling today?") without forcing a written entry
 * 5.3 Asymmetric Bento Quick Actions (Write Journal Hero, Record Voice, Breathing, Mood Insights)
 * 5.4 Live Mood Overview connected to real local SQLCipher records (with honest empty state)
 * 5.5 Compact Editorial Recent Journal Timeline
 * 5.6 Wellness Inspiration & Quote
 * 5.7 Accessible Emergency 114 Support Entry Point
 */

import { useState, type JSX } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { calculateMoodAnalytics } from '../../src/features/mood-tracking/moodAnalyticsService.ts';
import { OFFLINE_MOTIVATIONAL_QUOTES } from '../../src/features/wellness-exercises/offlineWellnessService.ts';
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
  NonClinicalBanner,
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
      greeting: isMorning ? 'Mwaramutse.' : isAfternoon ? 'Mwiriwe.' : 'ijoro ryiza.',
      subtext: 'Fata akanya gato ko kwita ku mutima wawe.',
      checkInPrompt: 'Wiyumva ute uyu munsi?',
    };
  }
  if (lang === 'fr') {
    return {
      greeting: isMorning ? 'Bonjour.' : isAfternoon ? 'Bon après-midi.' : 'Bonsoir.',
      subtext: 'Prenez un moment calme pour vous-même.',
      checkInPrompt: 'Comment vous sentez-vous aujourd’hui ?',
    };
  }
  return {
    greeting: isMorning ? 'Good morning.' : isAfternoon ? 'Good afternoon.' : 'Good evening.',
    subtext: 'Take a quiet moment for yourself.',
    checkInPrompt: 'How are you feeling today?',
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

  const dailyQuote =
    OFFLINE_MOTIVATIONAL_QUOTES[0]?.[lang] ?? OFFLINE_MOTIVATIONAL_QUOTES[0]?.en ?? '';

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
    readonly activeBg: string;
  }> = [
    {
      value: 'positive',
      label: dict.journaling.moodPositive,
      icon: 'mood-calm',
      activeBg: BRAND_PALETTE.sageGreen,
    },
    {
      value: 'neutral',
      label: dict.journaling.moodNeutral,
      icon: 'mood-steady',
      activeBg: BRAND_PALETTE.warmBeige,
    },
    {
      value: 'negative',
      label: dict.journaling.moodNegative,
      icon: 'mood-heavy',
      activeBg: BRAND_PALETTE.softOrange,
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
      rightActionIcon="lock"
      onPressRightAction={() => {
        store.setSessionLocked(true);
        router.replace('/authentication/lock');
      }}
    >
      {/* 5.2 Daily Reflection Check-In (Gentle, Non-Judgmental, Never Mandatory) */}
      <GlassFocalCard>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>DAILY CHECK-IN</Text>
          {state.todayQuickMood ? (
            <Text style={styles.recordedCheckInTag}>Recorded locally</Text>
          ) : null}
        </View>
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
                onPress={() =>
                  store.setTodayQuickMood(isSelected ? null : opt.value)
                }
                style={[
                  styles.moodOptionTile,
                  isSelected
                    ? { backgroundColor: opt.activeBg, borderColor: BRAND_PALETTE.deepNavy }
                    : styles.moodOptionTileDefault,
                ]}
              >
                <AppIcon name={opt.icon} size={22} color={BRAND_PALETTE.deepNavy} />
                <Text style={styles.moodOptionLabel} numberOfLines={1}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlassFocalCard>

      {/* 5.3 Quick Actions — Asymmetric Editorial Bento */}
      <NavyFeatureCard>
        <View style={styles.heroCardTopRow}>
          <View style={styles.heroIconWrap}>
            <AppIcon name="notebook" size={22} color={BRAND_PALETTE.deepNavy} />
          </View>
          <View style={styles.heroTagPill}>
            <Text style={styles.heroTagText}>ENCRYPTED NOTEBOOK</Text>
          </View>
        </View>
        <Text style={styles.heroTitle}>{dict.journaling.newEntryTitle}</Text>
        <Text style={styles.heroSubtitle}>{dict.onboarding.howJournalingWorksBody}</Text>
        <PrimaryButton
          label={dict.journaling.saveEntry}
          icon="plus"
          variant="sage"
          onPress={() => router.push('/(main)/journal')}
        />
      </NavyFeatureCard>

      <View style={styles.bentoSecondaryGrid}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/journal')}
          style={styles.bentoTileWarm}
        >
          <View style={styles.bentoIconBadgeNavy}>
            <AppIcon name="waveform" size={18} color={BRAND_PALETTE.offWhite} />
          </View>
          <Text style={styles.bentoTileTitle}>{dict.voiceJournal.screenTitle}</Text>
          <Text style={styles.bentoTileCaption}>Vosk Offline</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/resources')}
          style={styles.bentoTileWarm}
        >
          <View style={styles.bentoIconBadgeSage}>
            <AppIcon name="wind" size={18} color={BRAND_PALETTE.deepNavy} />
          </View>
          <Text style={styles.bentoTileTitle}>{dict.resources.breathingTab}</Text>
          <Text style={styles.bentoTileCaption}>4-4-6 Rhythm</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(main)/insights')}
          style={styles.bentoTileWarm}
        >
          <View style={styles.bentoIconBadgeNavy}>
            <AppIcon name="chart-line" size={18} color={BRAND_PALETTE.offWhite} />
          </View>
          <Text style={styles.bentoTileTitle}>{dict.navigation.insights}</Text>
          <Text style={styles.bentoTileCaption}>7-Day Patterns</Text>
        </Pressable>
      </View>

      {/* 5.4 Mood Overview (Real Data Only — Never Invented Statistics) */}
      <OutlinedEditorialCard>
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionLabel}>7-DAY OVERVIEW</Text>
            <Text style={styles.cardHeading}>{dict.insights.distributionHeading}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(main)/insights')}
            style={styles.textLinkButton}
          >
            <Text style={styles.textLinkLabel}>{dict.navigation.insights}</Text>
            <AppIcon name="chevron-right" size={14} color={BRAND_PALETTE.deepNavy} />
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
          <View style={styles.overviewMetricsWrap}>
            <View style={styles.overviewStatRow}>
              <View style={styles.overviewStatBox}>
                <Text style={styles.overviewStatNumber}>{analytics.totalEntries}</Text>
                <Text style={styles.overviewStatCaption}>Entries (7d)</Text>
              </View>
              <View style={styles.overviewStatBox}>
                <Text style={styles.overviewStatNumber}>
                  {analytics.distribution.positiveCount}
                </Text>
                <Text style={styles.overviewStatCaption}>{dict.journaling.moodPositive}</Text>
              </View>
              <View style={styles.overviewStatBox}>
                <Text style={styles.overviewStatNumber}>
                  {analytics.distribution.neutralCount}
                </Text>
                <Text style={styles.overviewStatCaption}>{dict.journaling.moodNeutral}</Text>
              </View>
              <View style={styles.overviewStatBox}>
                <Text style={styles.overviewStatNumber}>
                  {analytics.distribution.negativeCount}
                </Text>
                <Text style={styles.overviewStatCaption}>{dict.journaling.moodNegative}</Text>
              </View>
            </View>
          </View>
        )}
      </OutlinedEditorialCard>

      {/* 5.5 Recent Journal Entries (Compact Editorial Timeline Items) */}
      {analytics.recentEntries.length > 0 ? (
        <WarmSurfaceCard>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardHeading}>{dict.insights.activityHistoryHeading}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(main)/journal')}
              style={styles.textLinkButton}
            >
              <Text style={styles.textLinkLabel}>{dict.navigation.journal}</Text>
              <AppIcon name="chevron-right" size={14} color={BRAND_PALETTE.deepNavy} />
            </Pressable>
          </View>

          <View style={styles.timelineList}>
            {analytics.recentEntries.slice(0, 4).map((entry) => {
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
                      name={entry.entryType === 'voice' ? 'waveform' : 'notebook'}
                      size={16}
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

      {/* 5.6 Wellness Inspiration */}
      <WarmSurfaceCard>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>REFLECTION</Text>
          <AppIcon name="sparkles" size={15} color={BRAND_PALETTE.deepNavy} />
        </View>
        <Text style={styles.quoteText}>“{dailyQuote}”</Text>
        <View style={styles.wellnessButtonsRow}>
          <PrimaryButton
            label={dict.resources.phraseLibraryTab}
            icon="book-open"
            compact
            variant="outline"
            onPress={() => router.push('/(main)/resources')}
          />
          <PrimaryButton
            label={dict.navigation.therapists}
            icon="user-round"
            compact
            variant="navy"
            onPress={() => router.push('/(main)/resources')}
          />
        </View>
      </WarmSurfaceCard>

      {/* 5.7 Emergency Support & Non-Clinical Clarity */}
      <NonClinicalBanner message={dict.insights.nonClinicalReminder} />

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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.coolGray,
    letterSpacing: 1.1,
  },
  recordedCheckInTag: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sageGreen,
  },
  checkInHeadline: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.xs,
  },
  moodSelectorRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  moodOptionTile: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
  },
  moodOptionTileDefault: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderColor: BRAND_PALETTE.warmBeige,
  },
  moodOptionLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    textAlign: 'center',
  },
  heroCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: BRAND_PALETTE.sageGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTagPill: {
    backgroundColor: 'rgba(248, 247, 244, 0.14)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.pill,
  },
  heroTagText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.offWhite,
    fontSize: 10,
  },
  heroTitle: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.offWhite,
  },
  heroSubtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.warmBeige,
  },
  bentoSecondaryGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  bentoTileWarm: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: 6,
  },
  bentoIconBadgeNavy: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  bentoIconBadgeSage: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BRAND_PALETTE.sageGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  bentoTileTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  bentoTileCaption: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.coolGray,
    fontSize: 10,
  },
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  textLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  textLinkLabel: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  overviewMetricsWrap: {
    paddingTop: SPACING.xs,
  },
  overviewStatRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  overviewStatBox: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    gap: 2,
  },
  overviewStatNumber: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  overviewStatCaption: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    fontSize: 10,
    textAlign: 'center',
  },
  timelineList: {
    gap: SPACING.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: BRAND_PALETTE.offWhite,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  timelineIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineTextCol: {
    flex: 1,
    gap: 2,
  },
  timelineTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  timelineDate: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
  },
  quoteText: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.deepNavy,
    marginVertical: SPACING.xs,
  },
  wellnessButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
