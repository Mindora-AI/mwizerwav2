/**
 * Mwizerwa AI — Professional Mood Data Visualization Suite (Section 6).
 *
 * Includes:
 * 1. Truthful Time-Series Mood & Activity Chart with interactive point selection & tooltip
 * 2. Segmented & Ring Sentiment Distribution Breakdown (counts, percentages, total analyzed)
 * 3. 28-Day Interactive Mood Calendar Grid (tappable days, neutral styling for days without data)
 * 4. Accessible text summary fallbacks for screen readers
 */

import { useState, type FC } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type {
  DailyTrendPoint,
  MoodDistribution,
} from '../../features/mood-tracking/moodAnalyticsService.ts';
import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../theme/tokens.ts';
import { AppIcon } from './IconSystem.tsx';

function getMoodColor(mood: SentimentLabel | 'none'): string {
  if (mood === 'positive') {
    return BRAND_PALETTE.sageGreen;
  }
  if (mood === 'negative') {
    return BRAND_PALETTE.softOrange;
  }
  if (mood === 'neutral') {
    return BRAND_PALETTE.deepNavy;
  }
  return BRAND_PALETTE.warmBeige;
}

export interface MoodTrendChartProps {
  readonly points: readonly DailyTrendPoint[];
  readonly moodLabels: {
    readonly positive: string;
    readonly neutral: string;
    readonly negative: string;
  };
  readonly emptyMessage: string;
}

export const MoodTrendChart: FC<MoodTrendChartProps> = ({
  points,
  moodLabels,
  emptyMessage,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(
    points.length > 0 ? points.length - 1 : 0,
  );

  if (points.length === 0) {
    return (
      <View style={styles.emptyChartBox}>
        <AppIcon name="chart-line" size={24} color={BRAND_PALETTE.coolGray} />
        <Text style={styles.emptyChartText}>{emptyMessage}</Text>
      </View>
    );
  }

  const maxCount = Math.max(1, ...points.map((p) => p.entryCount));
  const safeSelected = points[Math.min(selectedIndex, points.length - 1)] ?? points[0];
  const selectedMoodLabel =
    safeSelected.dominantMood === 'positive'
      ? moodLabels.positive
      : safeSelected.dominantMood === 'negative'
        ? moodLabels.negative
        : moodLabels.neutral;

  return (
    <View
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`Mood trend chart with ${points.length} active days. Selected date ${safeSelected.dateKey} has ${safeSelected.entryCount} entries with ${selectedMoodLabel} tone.`}
      style={styles.chartContainer}
    >
      {/* Interactive Tooltip Header */}
      <View style={styles.tooltipPill}>
        <View style={styles.tooltipLeft}>
          <View
            style={[
              styles.moodDotLarge,
              { backgroundColor: getMoodColor(safeSelected.dominantMood) },
            ]}
          />
          <View>
            <Text style={styles.tooltipDate}>{safeSelected.dateKey}</Text>
            <Text style={styles.tooltipSubtitle}>{selectedMoodLabel}</Text>
          </View>
        </View>
        <View style={styles.tooltipCountBadge}>
          <Text style={styles.tooltipCountText}>
            {safeSelected.entryCount} {safeSelected.entryCount === 1 ? 'entry' : 'entries'}
          </Text>
        </View>
      </View>

      {/* Truthful Categorical Lane + Activity Bar Columns */}
      <View style={styles.columnsRow}>
        {points.slice(-10).map((pt, idx) => {
          const isSelected = pt.dateKey === safeSelected.dateKey;
          const heightRatio = Math.max(0.24, pt.entryCount / maxCount);
          const barHeight = Math.round(heightRatio * 104);
          const shortDate = pt.dateKey.slice(5); // MM-DD

          return (
            <Pressable
              key={pt.dateKey}
              accessibilityRole="button"
              accessibilityLabel={`${pt.dateKey}: ${pt.entryCount} entries`}
              onPress={() => setSelectedIndex(idx)}
              style={styles.columnTouchTarget}
            >
              <View style={styles.columnTrack}>
                <View
                  style={[
                    styles.columnFill,
                    {
                      height: barHeight,
                      backgroundColor: getMoodColor(pt.dominantMood),
                      opacity: isSelected ? 1 : 0.68,
                      borderWidth: isSelected ? 2 : 0,
                      borderColor: BRAND_PALETTE.deepNavy,
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.axisLabel,
                  isSelected ? styles.axisLabelActive : null,
                ]}
              >
                {shortDate}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: BRAND_PALETTE.sageGreen }]} />
          <Text style={styles.legendText}>{moodLabels.positive}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: BRAND_PALETTE.deepNavy }]} />
          <Text style={styles.legendText}>{moodLabels.neutral}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: BRAND_PALETTE.softOrange }]} />
          <Text style={styles.legendText}>{moodLabels.negative}</Text>
        </View>
      </View>
    </View>
  );
};

export interface SentimentDistributionChartProps {
  readonly distribution: MoodDistribution;
  readonly totalAnalyzed: number;
  readonly hasSufficientData: boolean;
  readonly moodLabels: {
    readonly positive: string;
    readonly neutral: string;
    readonly negative: string;
  };
  readonly insufficientMessage: string;
}

export const SentimentDistributionChart: FC<SentimentDistributionChartProps> = ({
  distribution,
  totalAnalyzed,
  hasSufficientData,
  moodLabels,
  insufficientMessage,
}) => {
  const posFlex = Math.max(distribution.positiveCount, 0);
  const neuFlex = Math.max(distribution.neutralCount, 0);
  const negFlex = Math.max(distribution.negativeCount, 0);
  const hasAny = posFlex + neuFlex + negFlex > 0;

  return (
    <View style={styles.distributionContainer}>
      {/* Segmented Proportional Bar */}
      <View style={styles.segmentedTrack}>
        {hasAny ? (
          <>
            {posFlex > 0 ? (
              <View
                style={[
                  styles.segmentBar,
                  { flex: posFlex, backgroundColor: BRAND_PALETTE.sageGreen },
                ]}
              />
            ) : null}
            {neuFlex > 0 ? (
              <View
                style={[
                  styles.segmentBar,
                  { flex: neuFlex, backgroundColor: BRAND_PALETTE.deepNavy },
                ]}
              />
            ) : null}
            {negFlex > 0 ? (
              <View
                style={[
                  styles.segmentBar,
                  { flex: negFlex, backgroundColor: BRAND_PALETTE.softOrange },
                ]}
              />
            ) : null}
          </>
        ) : (
          <View
            style={[
              styles.segmentBar,
              { flex: 1, backgroundColor: BRAND_PALETTE.warmBeige },
            ]}
          />
        )}
      </View>

      {/* Detailed Breakdown Rows */}
      <View style={styles.breakdownGrid}>
        <View style={styles.breakdownCard}>
          <View style={[styles.legendSwatch, { backgroundColor: BRAND_PALETTE.sageGreen }]} />
          <Text style={styles.breakdownCount}>{distribution.positiveCount}</Text>
          <Text style={styles.breakdownPct}>
            {hasSufficientData && distribution.positivePct !== null
              ? `${distribution.positivePct}%`
              : '—'}
          </Text>
          <Text style={styles.breakdownLabel}>{moodLabels.positive}</Text>
        </View>

        <View style={styles.breakdownCard}>
          <View style={[styles.legendSwatch, { backgroundColor: BRAND_PALETTE.deepNavy }]} />
          <Text style={styles.breakdownCount}>{distribution.neutralCount}</Text>
          <Text style={styles.breakdownPct}>
            {hasSufficientData && distribution.neutralPct !== null
              ? `${distribution.neutralPct}%`
              : '—'}
          </Text>
          <Text style={styles.breakdownLabel}>{moodLabels.neutral}</Text>
        </View>

        <View style={styles.breakdownCard}>
          <View style={[styles.legendSwatch, { backgroundColor: BRAND_PALETTE.softOrange }]} />
          <Text style={styles.breakdownCount}>{distribution.negativeCount}</Text>
          <Text style={styles.breakdownPct}>
            {hasSufficientData && distribution.negativePct !== null
              ? `${distribution.negativePct}%`
              : '—'}
          </Text>
          <Text style={styles.breakdownLabel}>{moodLabels.negative}</Text>
        </View>
      </View>

      <Text style={styles.totalAnalyzedCaption}>
        Total analyzed entries: {totalAnalyzed}
        {!hasSufficientData ? ` • ${insufficientMessage}` : ''}
      </Text>
    </View>
  );
};

export interface MoodCalendarGridProps {
  readonly dailyTrend: readonly DailyTrendPoint[];
  readonly selectedDateKey: string | null;
  readonly onSelectDateKey: (dateKey: string | null) => void;
  readonly referenceDate?: Date;
}

export const MoodCalendarGrid: FC<MoodCalendarGridProps> = ({
  dailyTrend,
  selectedDateKey,
  onSelectDateKey,
  referenceDate,
}) => {
  const now = referenceDate ?? new Date();
  const byDate = new Map<string, DailyTrendPoint>();
  for (const pt of dailyTrend) {
    byDate.set(pt.dateKey, pt);
  }

  // Build 28-day window ending today
  const days: Array<{
    dateKey: string;
    dayNumber: string;
    point: DailyTrendPoint | null;
  }> = [];

  for (let offset = 27; offset >= 0; offset -= 1) {
    const d = new Date(now.getTime());
    d.setUTCDate(d.getUTCDate() - offset);
    const dateKey = d.toISOString().slice(0, 10);
    const dayNumber = String(d.getUTCDate());
    days.push({
      dateKey,
      dayNumber,
      point: byDate.get(dateKey) ?? null,
    });
  }

  return (
    <View style={styles.calendarWrapper}>
      <View style={styles.calendarGrid}>
        {days.map((day) => {
          const isSelected = selectedDateKey === day.dateKey;
          const hasData = day.point !== null;
          const dotColor = day.point ? getMoodColor(day.point.dominantMood) : 'transparent';

          return (
            <Pressable
              key={day.dateKey}
              accessibilityRole="button"
              accessibilityLabel={`${day.dateKey}${hasData ? `, ${day.point?.entryCount} entries` : ', no entries'}`}
              onPress={() =>
                onSelectDateKey(isSelected ? null : day.dateKey)
              }
              style={[
                styles.calendarCell,
                hasData ? styles.calendarCellWithData : styles.calendarCellEmpty,
                isSelected ? styles.calendarCellSelected : null,
              ]}
            >
              <Text
                style={[
                  styles.calendarDayText,
                  isSelected ? styles.calendarDayTextSelected : null,
                ]}
              >
                {day.dayNumber}
              </Text>
              <View
                style={[
                  styles.calendarMoodDot,
                  {
                    backgroundColor: isSelected
                      ? BRAND_PALETTE.offWhite
                      : dotColor,
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chartContainer: {
    gap: SPACING.md,
  },
  emptyChartBox: {
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: BRAND_PALETTE.offWhite,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
  },
  emptyChartText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.coolGray,
    textAlign: 'center',
  },
  tooltipPill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: BRAND_PALETTE.offWhite,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
  },
  tooltipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  moodDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  tooltipDate: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  tooltipSubtitle: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
  },
  tooltipCountBadge: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.pill,
  },
  tooltipCountText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  columnsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 136,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  columnTouchTarget: {
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  columnTrack: {
    width: 18,
    height: 104,
    borderRadius: 9,
    backgroundColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  columnFill: {
    width: '100%',
    borderRadius: 9,
  },
  axisLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.coolGray,
  },
  axisLabelActive: {
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingTop: SPACING.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
  },
  distributionContainer: {
    gap: SPACING.md,
  },
  segmentedTrack: {
    height: 16,
    borderRadius: BORDER_RADIUS.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 3,
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  segmentBar: {
    height: '100%',
    borderRadius: BORDER_RADIUS.pill,
  },
  breakdownGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  breakdownCard: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.offWhite,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
    gap: 2,
  },
  breakdownCount: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    marginTop: 4,
  },
  breakdownPct: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.coolGray,
  },
  breakdownLabel: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
  },
  totalAnalyzedCaption: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
  },
  calendarWrapper: {
    gap: SPACING.sm,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  calendarCell: {
    width: '12.2%',
    minWidth: 38,
    height: 44,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  calendarCellEmpty: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
  },
  calendarCellWithData: {
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  calendarCellSelected: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  calendarDayText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '600',
  },
  calendarDayTextSelected: {
    color: BRAND_PALETTE.offWhite,
  },
  calendarMoodDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
