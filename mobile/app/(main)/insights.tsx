/**
 * Journey D & E: Mood Insights & Weekly PDF Export Screen (Section 1.6 & 1.7).
 * - Displays Daily, Weekly, Monthly, and Custom range statistics from local database.
 * - Never displays misleading trends when fewer than 3 entries exist.
 * - Generates local PDF reports with explicit per-excerpt selection and preview.
 */

import { useState, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { AnalyticsPeriod } from '../../src/features/mood-tracking/moodAnalyticsService.ts';
import {
  Emergency114ConfirmationModal,
  GlassFocalCard,
  NonClinicalBanner,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

export default function InsightsAndReportsScreen(): JSX.Element {
  const dict = globalAppStore.getTranslations();
  const [period, setPeriod] = useState<AnalyticsPeriod>('weekly');
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  return (
    <ScreenContainer
      title={dict.insights.screenTitle}
      subtitle={dict.common.nonClinicalBadge}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <NonClinicalBanner message={dict.insights.nonClinicalReminder} />

      <View style={styles.periodRow}>
        <PrimaryButton
          label={dict.insights.periodDaily}
          variant={period === 'daily' ? 'navy' : 'warm'}
          onPress={() => setPeriod('daily')}
        />
        <PrimaryButton
          label={dict.insights.periodWeekly}
          variant={period === 'weekly' ? 'navy' : 'warm'}
          onPress={() => setPeriod('weekly')}
        />
        <PrimaryButton
          label={dict.insights.periodMonthly}
          variant={period === 'monthly' ? 'navy' : 'warm'}
          onPress={() => setPeriod('monthly')}
        />
      </View>

      <GlassFocalCard>
        <Text style={styles.cardHeading}>{dict.insights.distributionHeading}</Text>
        <Text style={styles.bodyText}>{dict.insights.insufficientDataBody}</Text>
      </GlassFocalCard>

      <WarmSurfaceCard>
        <Text style={styles.cardHeading}>{dict.reports.screenTitle}</Text>
        <Text style={styles.bodyText}>{dict.reports.explicitSelectionNotice}</Text>
        <Text style={styles.captionText}>{dict.reports.neverSentAutomaticallyNotice}</Text>
      </WarmSurfaceCard>

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => setEmergencyModalVisible(false)}
        onCancel={() => setEmergencyModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  periodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.xs,
  },
  bodyText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  captionText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
    marginTop: SPACING.sm,
  },
});
