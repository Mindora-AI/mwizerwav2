/**
 * Mwizerwa AI — Mood Insights, Time-Series Visualization, Mood Calendar & PDF Export (Section 6).
 *
 * Implements:
 * 6.1 Truthful Mood Trend Time-Series Chart (Daily, Weekly, Monthly, Custom)
 * 6.2 Segmented Sentiment Distribution Breakdown (counts, percentages, total analyzed)
 * 6.3 Interactive 28-Day Mood Calendar Grid with day-tap entry inspection
 * 6.4 Non-Clinical Insight Cards derived strictly from real local data
 * 6.5 Integrated Weekly PDF Report Builder with explicit per-excerpt selection & preview
 */

import { useState, type JSX } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  calculateMoodAnalytics,
  type AnalyticsPeriod,
} from '../../src/features/mood-tracking/moodAnalyticsService.ts';
import { formatLocalizedDate } from '../../src/localization/index.ts';
import type { GeneratedWeeklyReport } from '../../src/services/export/weeklyPdfReportService.ts';
import {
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
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import {
  MoodCalendarGrid,
  MoodTrendChart,
  SentimentDistributionChart,
} from '../../src/shared/components/MoodCharts.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

export default function InsightsAndReportsScreen(): JSX.Element {
  const { state, dict, store } = useAppStore();
  const [period, setPeriod] = useState<AnalyticsPeriod>('weekly');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // Weekly PDF Export state
  const [selectedExcerptIds, setSelectedExcerptIds] = useState<string[]>([]);
  const [userReportNotes, setUserReportNotes] = useState<string>('');
  const [generatedReport, setGeneratedReport] = useState<GeneratedWeeklyReport | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  const lang = state.language;
  const analytics = calculateMoodAnalytics({
    entries: state.entries,
    period,
    language: lang,
  });

  // Derive non-clinical insight metrics from real local records
  const activeDaysCount = analytics.dailyTrend.length;
  let dominantSentimentSummary = 'No entries recorded yet';
  if (analytics.totalEntries > 0) {
    const { positiveCount, neutralCount, negativeCount } = analytics.distribution;
    if (positiveCount >= neutralCount && positiveCount >= negativeCount) {
      dominantSentimentSummary = dict.journaling.moodPositive;
    } else if (negativeCount > positiveCount && negativeCount >= neutralCount) {
      dominantSentimentSummary = dict.journaling.moodNegative;
    } else {
      dominantSentimentSummary = dict.journaling.moodNeutral;
    }
  }

  const entriesForSelectedCalendarDay = selectedCalendarDate
    ? state.entries.filter(
        (e) => !e.isDraft && e.createdAt.slice(0, 10) === selectedCalendarDate,
      )
    : [];

  const toggleExcerptSelection = (entryId: string): void => {
    setSelectedExcerptIds((prev) =>
      prev.includes(entryId) ? prev.filter((id) => id !== entryId) : [...prev, entryId],
    );
  };

  const handleGenerateReportPreview = (): void => {
    setShareFeedback(null);
    const report = store.pdfReportService.generateWeeklyReportPreviewAndPdf({
      entriesInPeriod: state.entries,
      selectedExcerptIds,
      userNotes: userReportNotes,
      language: lang,
      periodStartIso: analytics.rangeStartIso,
      periodEndIso: analytics.rangeEndIso,
    });
    setGeneratedReport(report);
  };

  const handleSharePdf = async (): Promise<void> => {
    if (!generatedReport) {
      return;
    }
    const result = await store.pdfReportService.shareAndCleanupTemporaryPdf(generatedReport);
    if (result.shared) {
      setShareFeedback(
        'PDF prepared locally & temporary cache scrubbed after OS share.',
      );
    }
  };

  const moodLabels = {
    positive: dict.journaling.moodPositive,
    neutral: dict.journaling.moodNeutral,
    negative: dict.journaling.moodNegative,
  };

  return (
    <ScreenContainer
      overline="NON-CLINICAL EMOTIONAL ANALYTICS"
      title={dict.insights.screenTitle}
      subtitle={dict.common.nonClinicalBadge}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <NonClinicalBanner message={dict.insights.nonClinicalReminder} />

      {/* Period Selector Pills */}
      <View style={styles.periodSelectorBar}>
        {(
          [
            { id: 'daily', label: dict.insights.periodDaily },
            { id: 'weekly', label: dict.insights.periodWeekly },
            { id: 'monthly', label: dict.insights.periodMonthly },
            { id: 'custom', label: dict.insights.periodCustom },
          ] as const
        ).map((item) => {
          const isActive = period === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => setPeriod(item.id)}
              style={[
                styles.periodPill,
                isActive ? styles.periodPillActive : null,
              ]}
            >
              <Text
                style={[
                  styles.periodPillText,
                  isActive ? styles.periodPillTextActive : null,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 6.4 Non-Clinical Mood Insight Cards (Real Data Only) */}
      <View style={styles.insightCardsRow}>
        <View style={styles.insightMetricCard}>
          <Text style={styles.insightOverline}>ENTRIES</Text>
          <Text style={styles.insightBigValue}>{analytics.totalEntries}</Text>
          <Text style={styles.insightSubtext}>In selected period</Text>
        </View>

        <View style={styles.insightMetricCard}>
          <Text style={styles.insightOverline}>ACTIVE DAYS</Text>
          <Text style={styles.insightBigValue}>{activeDaysCount}</Text>
          <Text style={styles.insightSubtext}>Days with reflections</Text>
        </View>

        <View style={styles.insightMetricCard}>
          <Text style={styles.insightOverline}>FREQUENT TONE</Text>
          <Text style={styles.insightToneValue} numberOfLines={2}>
            {dominantSentimentSummary}
          </Text>
          <Text style={styles.insightSubtext}>Approximate indicator</Text>
        </View>
      </View>

      {/* 6.1 Mood Trend Time-Series Chart */}
      <GlassFocalCard>
        <View style={styles.cardHeaderRow}>
          <View>
            <Text style={styles.sectionLabel}>TIME-SERIES ACTIVITY & TONE</Text>
            <Text style={styles.cardHeading}>{dict.insights.activityHistoryHeading}</Text>
          </View>
          <AppIcon name="chart-line" size={18} color={BRAND_PALETTE.deepNavy} />
        </View>

        <MoodTrendChart
          points={analytics.dailyTrend}
          moodLabels={moodLabels}
          emptyMessage={dict.insights.insufficientDataBody}
        />
      </GlassFocalCard>

      {/* 6.2 Sentiment Distribution Breakdown */}
      <OutlinedEditorialCard>
        <View style={styles.cardHeaderRow}>
          <View>
            <Text style={styles.sectionLabel}>SENTIMENT BREAKDOWN</Text>
            <Text style={styles.cardHeading}>{dict.insights.distributionHeading}</Text>
          </View>
          <AppIcon name="sparkles" size={18} color={BRAND_PALETTE.deepNavy} />
        </View>

        <SentimentDistributionChart
          distribution={analytics.distribution}
          totalAnalyzed={analytics.totalEntries}
          hasSufficientData={analytics.hasSufficientDataForTrends}
          moodLabels={moodLabels}
          insufficientMessage={dict.insights.insufficientDataTitle}
        />
      </OutlinedEditorialCard>

      {/* 6.3 28-Day Mood Calendar Grid */}
      <WarmSurfaceCard>
        <View style={styles.cardHeaderRow}>
          <View>
            <Text style={styles.sectionLabel}>28-DAY MOOD CALENDAR</Text>
            <Text style={styles.cardHeading}>Tap a day to view entries</Text>
          </View>
          <AppIcon name="calendar" size={18} color={BRAND_PALETTE.deepNavy} />
        </View>

        <MoodCalendarGrid
          dailyTrend={analytics.dailyTrend}
          selectedDateKey={selectedCalendarDate}
          onSelectDateKey={setSelectedCalendarDate}
        />

        {selectedCalendarDate ? (
          <View style={styles.calendarDayDetailBox}>
            <Text style={styles.calendarDetailHeading}>
              {selectedCalendarDate} ({entriesForSelectedCalendarDay.length} entries)
            </Text>
            {entriesForSelectedCalendarDay.length === 0 ? (
              <Text style={styles.captionText}>
                No journal entries were recorded on this day.
              </Text>
            ) : (
              entriesForSelectedCalendarDay.map((entry) => (
                <View key={entry.id} style={styles.calendarEntryRow}>
                  <Text style={styles.calendarEntryTitle} numberOfLines={1}>
                    {entry.title || entry.content}
                  </Text>
                  <MoodBadge
                    mood={entry.userMoodTag ?? entry.sentimentLabel}
                    label={entry.userMoodTag ?? entry.sentimentLabel ?? 'neutral'}
                  />
                </View>
              ))
            )}
          </View>
        ) : null}
      </WarmSurfaceCard>

      {/* Weekly PDF Report Studio (Explicit Excerpt Selection Required) */}
      <NavyFeatureCard>
        <View style={styles.cardHeaderRow}>
          <View>
            <Text style={styles.navyOverline}>LOCAL EXPORT</Text>
            <Text style={styles.navyHeading}>{dict.reports.screenTitle}</Text>
          </View>
          <AppIcon name="share" size={20} color={BRAND_PALETTE.offWhite} />
        </View>
        <Text style={styles.navyBodyText}>{dict.reports.explicitSelectionNotice}</Text>

        {/* Explicit Per-Excerpt Selection List */}
        {state.entries.filter((e) => !e.isDraft).length > 0 ? (
          <View style={styles.excerptSelectionList}>
            <Text style={styles.excerptSelectionHeading}>
              {dict.reports.selectExcerptsHeading} ({selectedExcerptIds.length} selected)
            </Text>
            {state.entries
              .filter((e) => !e.isDraft)
              .slice(0, 5)
              .map((entry) => {
                const isChecked = selectedExcerptIds.includes(entry.id);
                return (
                  <Pressable
                    key={entry.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isChecked }}
                    onPress={() => toggleExcerptSelection(entry.id)}
                    style={[
                      styles.excerptCheckboxRow,
                      isChecked ? styles.excerptCheckboxRowActive : null,
                    ]}
                  >
                    <View
                      style={[
                        styles.checkboxSquare,
                        isChecked ? styles.checkboxSquareChecked : null,
                      ]}
                    >
                      {isChecked ? (
                        <AppIcon name="check" size={12} color={BRAND_PALETTE.deepNavy} />
                      ) : null}
                    </View>
                    <View style={styles.excerptTextCol}>
                      <Text style={styles.excerptRowTitle} numberOfLines={1}>
                        {entry.title || entry.content}
                      </Text>
                      <Text style={styles.excerptRowDate}>
                        {formatLocalizedDate(entry.createdAt, lang)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
          </View>
        ) : null}

        <TextInput
          accessibilityLabel={dict.reports.userNotesPlaceholder}
          placeholder={dict.reports.userNotesPlaceholder}
          placeholderTextColor={BRAND_PALETTE.coolGray}
          value={userReportNotes}
          onChangeText={setUserReportNotes}
          multiline
          style={styles.reportNotesInput}
        />

        <PrimaryButton
          label={dict.reports.previewReportAction}
          icon="notebook"
          variant="sage"
          onPress={handleGenerateReportPreview}
        />

        {generatedReport ? (
          <View style={styles.reportPreviewCard}>
            <Text style={styles.reportPreviewTitle}>
              PDF Preview Ready • {generatedReport.totalEntriesCount} total entries •{' '}
              {generatedReport.includedExcerptsCount} excerpts included
            </Text>
            <Text style={styles.reportPreviewUri}>{generatedReport.localPdfUri}</Text>
            {shareFeedback ? (
              <Text style={styles.shareSuccessText}>{shareFeedback}</Text>
            ) : null}
            <PrimaryButton
              label={dict.reports.sharePdfAction}
              icon="share"
              compact
              variant="navy"
              onPress={() => {
                void handleSharePdf();
              }}
            />
          </View>
        ) : null}

        <Text style={styles.navyFooterCaption}>
          {dict.reports.neverSentAutomaticallyNotice}
        </Text>
      </NavyFeatureCard>

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void store.emergencyService.confirmAndOpenDialer(true, lang);
          setEmergencyModalVisible(false);
        }}
        onCancel={() => setEmergencyModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  periodSelectorBar: {
    flexDirection: 'row',
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.pill,
    padding: 4,
    gap: 4,
  },
  periodPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodPillActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  periodPillText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  periodPillTextActive: {
    color: BRAND_PALETTE.offWhite,
  },
  insightCardsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  insightMetricCard: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    justifyContent: 'space-between',
    gap: 4,
  },
  insightOverline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 9,
    color: BRAND_PALETTE.coolGray,
  },
  insightBigValue: {
    ...TYPOGRAPHY_SCALE.pageHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  insightToneValue: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  insightSubtext: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.deepNavy,
    opacity: 0.75,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  sectionLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.coolGray,
    letterSpacing: 1.0,
  },
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  calendarDayDetailBox: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.xs,
    gap: SPACING.xs,
  },
  calendarDetailHeading: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  calendarEntryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: 4,
  },
  calendarEntryTitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.deepNavy,
    flex: 1,
  },
  captionText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
  },
  navyOverline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sageGreen,
  },
  navyHeading: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.offWhite,
  },
  navyBodyText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.warmBeige,
  },
  excerptSelectionList: {
    gap: SPACING.xs,
  },
  excerptSelectionHeading: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.offWhite,
  },
  excerptCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(248, 247, 244, 0.08)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(230, 221, 210, 0.25)',
  },
  excerptCheckboxRowActive: {
    borderColor: BRAND_PALETTE.sageGreen,
    backgroundColor: 'rgba(107, 175, 123, 0.18)',
  },
  checkboxSquare: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSquareChecked: {
    backgroundColor: BRAND_PALETTE.sageGreen,
    borderColor: BRAND_PALETTE.sageGreen,
  },
  excerptTextCol: {
    flex: 1,
  },
  excerptRowTitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.offWhite,
  },
  excerptRowDate: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.coolGray,
  },
  reportNotesInput: {
    backgroundColor: BRAND_PALETTE.offWhite,
    color: BRAND_PALETTE.deepNavy,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    minHeight: 72,
    ...TYPOGRAPHY_SCALE.body,
  },
  reportPreviewCard: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  reportPreviewTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  reportPreviewUri: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.coolGray,
  },
  shareSuccessText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.sageGreen,
    fontWeight: '600',
  },
  navyFooterCaption: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
  },
});
