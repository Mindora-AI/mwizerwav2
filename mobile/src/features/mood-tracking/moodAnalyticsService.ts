/**
 * Local Mood Dashboard & Analytics Engine (Section 1.6).
 *
 * Rules:
 * - Computed 100% from locally persisted encrypted journal records.
 * - Supports Daily, Weekly, Monthly, and Custom date ranges.
 * - Never displays misleading percentage statistics when fewer than 3 entries exist in the window.
 * - Clearly communicates that sentiment trends are approximate indicators, not clinical assessments.
 */

import type { JournalEntryRecord } from '../../database/repositories/journalRepository.ts';
import { getDictionary, type SupportedLanguage } from '../../localization/index.ts';
import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface MoodDistribution {
  readonly positiveCount: number;
  readonly neutralCount: number;
  readonly negativeCount: number;
  readonly positivePct: number | null;
  readonly neutralPct: number | null;
  readonly negativePct: number | null;
}

export interface DailyTrendPoint {
  readonly dateKey: string; // YYYY-MM-DD
  readonly entryCount: number;
  readonly dominantMood: SentimentLabel | 'none';
}

export interface MoodDashboardAnalytics {
  readonly period: AnalyticsPeriod;
  readonly rangeStartIso: string;
  readonly rangeEndIso: string;
  readonly totalEntries: number;
  readonly hasSufficientDataForTrends: boolean;
  readonly minimumEntriesRequired: number;
  readonly todaysMoodOverview: SentimentLabel | 'no_entries_today';
  readonly distribution: MoodDistribution;
  readonly dailyTrend: readonly DailyTrendPoint[];
  readonly recentEntries: readonly JournalEntryRecord[];
  readonly nonClinicalDisclaimer: string;
}

export const MIN_ENTRIES_FOR_MEANINGFUL_TRENDS = 3;

export function resolvePeriodWindow(
  period: AnalyticsPeriod,
  referenceNow: Date = new Date(),
  customStartIso?: string,
  customEndIso?: string,
): { startIso: string; endIso: string } {
  const endIso = customEndIso ?? referenceNow.toISOString();
  if (period === 'custom' && customStartIso) {
    return { startIso: customStartIso, endIso };
  }

  const start = new Date(referenceNow.getTime());
  if (period === 'daily') {
    start.setUTCHours(0, 0, 0, 0);
  } else if (period === 'weekly') {
    start.setUTCDate(start.getUTCDate() - 7);
  } else {
    start.setUTCDate(start.getUTCDate() - 30);
  }
  return { startIso: start.toISOString(), endIso };
}

export function calculateMoodAnalytics(params: {
  entries: readonly JournalEntryRecord[];
  period: AnalyticsPeriod;
  language: SupportedLanguage;
  referenceNow?: Date;
  customStartIso?: string;
  customEndIso?: string;
}): MoodDashboardAnalytics {
  const now = params.referenceNow ?? new Date();
  const { startIso, endIso } = resolvePeriodWindow(
    params.period,
    now,
    params.customStartIso,
    params.customEndIso,
  );
  const dict = getDictionary(params.language);

  const nonDraftEntries = params.entries.filter(
    (e) => !e.isDraft && e.createdAt >= startIso && e.createdAt <= endIso,
  );

  const todayPrefix = now.toISOString().slice(0, 10);
  const todaysEntries = params.entries.filter(
    (e) => !e.isDraft && e.createdAt.startsWith(todayPrefix),
  );

  let todaysMoodOverview: SentimentLabel | 'no_entries_today' = 'no_entries_today';
  if (todaysEntries.length > 0) {
    const latestToday = todaysEntries[0];
    todaysMoodOverview = latestToday.userMoodTag ?? latestToday.sentimentLabel ?? 'neutral';
  }

  let positiveCount = 0;
  let neutralCount = 0;
  let negativeCount = 0;

  const byDate = new Map<string, SentimentLabel[]>();

  for (const entry of nonDraftEntries) {
    const effectiveMood: SentimentLabel =
      entry.userMoodTag ?? entry.sentimentLabel ?? 'neutral';
    if (effectiveMood === 'positive') {
      positiveCount += 1;
    } else if (effectiveMood === 'negative') {
      negativeCount += 1;
    } else {
      neutralCount += 1;
    }

    const dayKey = entry.createdAt.slice(0, 10);
    const list = byDate.get(dayKey) ?? [];
    list.push(effectiveMood);
    byDate.set(dayKey, list);
  }

  const totalEntries = nonDraftEntries.length;
  const hasSufficientDataForTrends = totalEntries >= MIN_ENTRIES_FOR_MEANINGFUL_TRENDS;

  // Never compute misleading percentages when fewer than MIN_ENTRIES_FOR_MEANINGFUL_TRENDS exist
  const distribution: MoodDistribution = {
    positiveCount,
    neutralCount,
    negativeCount,
    positivePct: hasSufficientDataForTrends
      ? Math.round((positiveCount / totalEntries) * 100)
      : null,
    neutralPct: hasSufficientDataForTrends
      ? Math.round((neutralCount / totalEntries) * 100)
      : null,
    negativePct: hasSufficientDataForTrends
      ? Math.round((negativeCount / totalEntries) * 100)
      : null,
  };

  const dailyTrend: DailyTrendPoint[] = Array.from(byDate.entries())
    .sort(([d1], [d2]) => (d1 < d2 ? -1 : 1))
    .map(([dateKey, moods]) => {
      const counts = { positive: 0, neutral: 0, negative: 0 };
      for (const m of moods) {
        counts[m] += 1;
      }
      let dominantMood: SentimentLabel = 'neutral';
      if (counts.positive >= counts.neutral && counts.positive >= counts.negative) {
        dominantMood = 'positive';
      } else if (counts.negative > counts.positive && counts.negative >= counts.neutral) {
        dominantMood = 'negative';
      }
      return {
        dateKey,
        entryCount: moods.length,
        dominantMood,
      };
    });

  return {
    period: params.period,
    rangeStartIso: startIso,
    rangeEndIso: endIso,
    totalEntries,
    hasSufficientDataForTrends,
    minimumEntriesRequired: MIN_ENTRIES_FOR_MEANINGFUL_TRENDS,
    todaysMoodOverview,
    distribution,
    dailyTrend,
    recentEntries: nonDraftEntries.slice(0, 5),
    nonClinicalDisclaimer: dict.insights.nonClinicalReminder,
  };
}
