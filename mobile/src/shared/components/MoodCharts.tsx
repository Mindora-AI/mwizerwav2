/**
 * Calm mood visualizations — navy + beige, readable at a glance.
 */

import { useEffect, useState, type FC } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type {
  DailyTrendPoint,
  MoodDistribution,
} from '../../features/mood-tracking/moodAnalyticsService.ts';
import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  FONT_FAMILIES,
  SEMANTIC_COLORS,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../theme/tokens.ts';
import { AppIcon } from './IconSystem.tsx';

function getMoodColor(mood: SentimentLabel | 'none'): string {
  if (mood === 'positive') {
    return SEMANTIC_COLORS.mood.positive;
  }
  if (mood === 'negative') {
    return SEMANTIC_COLORS.mood.negative;
  }
  if (mood === 'neutral') {
    return SEMANTIC_COLORS.mood.neutral;
  }
  return 'rgba(10, 37, 64, 0.12)';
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
  const visiblePoints = points.slice(-10);
  const [selectedKey, setSelectedKey] = useState<string | null>(
    visiblePoints.length > 0 ? visiblePoints[visiblePoints.length - 1]!.dateKey : null,
  );

  useEffect(() => {
    const nextVisible = points.slice(-10);
    if (nextVisible.length === 0) {
      setSelectedKey(null);
      return;
    }
    setSelectedKey((prev) => {
      if (prev && nextVisible.some((p) => p.dateKey === prev)) {
        return prev;
      }
      return nextVisible[nextVisible.length - 1]!.dateKey;
    });
  }, [points]);

  if (visiblePoints.length === 0) {
    return (
      <View style={styles.emptyChartBox}>
        <AppIcon name="chart-line" size={22} color={BRAND_PALETTE.inkMuted} />
        <Text style={styles.emptyChartText}>{emptyMessage}</Text>
      </View>
    );
  }

  const maxCount = Math.max(1, ...visiblePoints.map((p) => p.entryCount));
  const safeSelected =
    visiblePoints.find((p) => p.dateKey === selectedKey) ??
    visiblePoints[visiblePoints.length - 1]!;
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
      accessibilityLabel={`Mood trend chart with ${visiblePoints.length} active days.`}
      style={styles.chartContainer}
    >
      <View style={styles.tooltipPill}>
        <View style={styles.tooltipLeft}>
          <View
            style={[
              styles.moodDotLarge,
              { backgroundColor: getMoodColor(safeSelected.dominantMood) },
            ]}
          />
          <View style={styles.tooltipTextCol}>
            <Text style={styles.tooltipDate}>{safeSelected.dateKey}</Text>
            <Text style={styles.tooltipSubtitle}>{selectedMoodLabel}</Text>
          </View>
        </View>
        <View style={styles.tooltipCountBadge}>
          <Text style={styles.tooltipCountText}>{safeSelected.entryCount}</Text>
        </View>
      </View>

      <View style={styles.columnsRow}>
        {visiblePoints.map((pt) => {
          const isSelected = pt.dateKey === safeSelected.dateKey;
          const heightRatio = Math.max(0.22, pt.entryCount / maxCount);
          const barHeight = Math.round(heightRatio * 108);
          const shortDate = pt.dateKey.slice(5);

          return (
            <Pressable
              key={pt.dateKey}
              accessibilityRole="button"
              onPress={() => setSelectedKey(pt.dateKey)}
              style={styles.columnTouchTarget}
            >
              <View style={styles.columnTrack}>
                <View
                  style={[
                    styles.columnFill,
                    {
                      height: barHeight,
                      backgroundColor: isSelected
                        ? BRAND_PALETTE.deepNavy
                        : getMoodColor(pt.dominantMood),
                      opacity: isSelected ? 1 : 0.85,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.axisLabel, isSelected ? styles.axisLabelActive : null]}>
                {shortDate}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: SEMANTIC_COLORS.mood.positive }]} />
          <Text style={styles.legendText}>{moodLabels.positive}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: SEMANTIC_COLORS.mood.neutral }]} />
          <Text style={styles.legendText}>{moodLabels.neutral}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: SEMANTIC_COLORS.mood.negative }]} />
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
      <View style={styles.segmentedTrack}>
        {hasAny ? (
          <>
            {posFlex > 0 ? (
              <View
                style={[
                  styles.segmentBar,
                  { flex: posFlex, backgroundColor: SEMANTIC_COLORS.mood.positive },
                ]}
              />
            ) : null}
            {neuFlex > 0 ? (
              <View
                style={[
                  styles.segmentBar,
                  { flex: neuFlex, backgroundColor: SEMANTIC_COLORS.mood.neutral },
                ]}
              />
            ) : null}
            {negFlex > 0 ? (
              <View
                style={[
                  styles.segmentBar,
                  { flex: negFlex, backgroundColor: SEMANTIC_COLORS.mood.negative },
                ]}
              />
            ) : null}
          </>
        ) : (
          <View
            style={[styles.segmentBar, { flex: 1, backgroundColor: 'rgba(10, 37, 64, 0.12)' }]}
          />
        )}
      </View>

      <View style={styles.breakdownGrid}>
        {(
          [
            ['positive', distribution.positiveCount, distribution.positivePct, moodLabels.positive],
            ['neutral', distribution.neutralCount, distribution.neutralPct, moodLabels.neutral],
            ['negative', distribution.negativeCount, distribution.negativePct, moodLabels.negative],
          ] as const
        ).map(([key, count, pct, label]) => (
          <View key={key} style={styles.breakdownCard}>
            <View
              style={[
                styles.legendSwatch,
                {
                  backgroundColor:
                    key === 'positive'
                      ? SEMANTIC_COLORS.mood.positive
                      : key === 'negative'
                        ? SEMANTIC_COLORS.mood.negative
                        : SEMANTIC_COLORS.mood.neutral,
                },
              ]}
            />
            <Text style={styles.breakdownCount}>{count}</Text>
            <Text style={styles.breakdownPct}>
              {hasSufficientData && pct !== null ? `${pct}%` : '—'}
            </Text>
            <Text style={styles.breakdownLabel} numberOfLines={2}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.totalAnalyzedCaption}>
        {totalAnalyzed}
        {!hasSufficientData ? ` · ${insufficientMessage}` : ''}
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

  const days: Array<{
    dateKey: string;
    dayNumber: string;
    point: DailyTrendPoint | null;
  }> = [];

  for (let offset = 27; offset >= 0; offset -= 1) {
    const d = new Date(now.getTime());
    d.setUTCDate(d.getUTCDate() - offset);
    const dateKey = d.toISOString().slice(0, 10);
    days.push({
      dateKey,
      dayNumber: String(d.getUTCDate()),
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
              onPress={() => onSelectDateKey(isSelected ? null : day.dateKey)}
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
                    backgroundColor: isSelected ? BRAND_PALETTE.warmBeige : dotColor,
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
    backgroundColor: BRAND_PALETTE.sandMuted,
    borderRadius: BORDER_RADIUS.lg,
  },
  emptyChartText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.inkMuted,
    textAlign: 'center',
  },
  tooltipPill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
  },
  tooltipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
    minWidth: 0,
  },
  tooltipTextCol: {
    flex: 1,
    minWidth: 0,
  },
  moodDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.18)',
  },
  tooltipDate: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  tooltipSubtitle: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  tooltipCountBadge: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.pill,
  },
  tooltipCountText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.warmBeige,
  },
  columnsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    paddingTop: SPACING.sm,
  },
  columnTouchTarget: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  columnTrack: {
    width: 16,
    height: 108,
    borderRadius: 10,
    backgroundColor: 'rgba(10, 37, 64, 0.08)',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  columnFill: {
    width: '100%',
    borderRadius: 10,
  },
  axisLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 9,
    color: BRAND_PALETTE.inkMuted,
  },
  axisLabelActive: {
    color: BRAND_PALETTE.deepNavy,
    fontFamily: FONT_FAMILIES.displaySemibold,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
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
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.16)',
  },
  legendText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  distributionContainer: {
    gap: SPACING.md,
  },
  segmentedTrack: {
    height: 14,
    borderRadius: BORDER_RADIUS.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 3,
    backgroundColor: 'rgba(10, 37, 64, 0.08)',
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
    minWidth: 0,
    backgroundColor: BRAND_PALETTE.sandMuted,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
    gap: 2,
  },
  breakdownCount: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    marginTop: 4,
  },
  breakdownPct: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.inkMuted,
  },
  breakdownLabel: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
  },
  totalAnalyzedCaption: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  calendarWrapper: {
    gap: SPACING.sm,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  calendarCell: {
    width: '12.5%',
    minWidth: 36,
    maxWidth: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
  },
  calendarCellEmpty: {
    backgroundColor: 'rgba(10, 37, 64, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
  },
  calendarCellWithData: {
    backgroundColor: BRAND_PALETTE.sandMuted,
  },
  calendarCellSelected: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  calendarDayText: {
    ...TYPOGRAPHY_SCALE.caption,
    fontFamily: FONT_FAMILIES.displaySemibold,
    color: BRAND_PALETTE.deepNavy,
  },
  calendarDayTextSelected: {
    color: BRAND_PALETTE.warmBeige,
  },
  calendarMoodDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
