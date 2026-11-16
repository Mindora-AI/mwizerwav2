import { useState, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmergencySupportService } from '../../src/features/emergency-support/emergencySupportService.ts';
import { OFFLINE_MOTIVATIONAL_QUOTES } from '../../src/features/wellness-exercises/offlineWellnessService.ts';
import {
  Emergency114ConfirmationModal,
  GlassFocalCard,
  MoodBadge,
  NonClinicalBanner,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

const emergencyService = new EmergencySupportService();

export default function HomeDashboardScreen(): JSX.Element {
  const router = useRouter();
  const state = globalAppStore.getState();
  const dict = globalAppStore.getTranslations();
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  const dailyQuote =
    OFFLINE_MOTIVATIONAL_QUOTES[0]?.[state.language] ?? OFFLINE_MOTIVATIONAL_QUOTES[0]?.en ?? '';

  const handleOpenEmergency = (): void => {
    emergencyService.requestEmergencyCall();
    setEmergencyModalVisible(true);
  };

  const handleConfirmEmergencyCall = async (): Promise<void> => {
    await emergencyService.confirmAndOpenDialer(true, state.language);
    setEmergencyModalVisible(false);
  };

  return (
    <ScreenContainer
      title={dict.common.appName}
      subtitle={dict.common.philosophy}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={handleOpenEmergency}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <GlassFocalCard>
        <Text style={styles.cardHeading}>{dict.journaling.newEntryTitle}</Text>
        <MoodBadge mood="positive" label={dict.common.nonClinicalBadge} isMock />
        <Text style={styles.quoteText}>{dailyQuote}</Text>
        <View style={styles.actionRow}>
          <PrimaryButton
            label={dict.navigation.journal}
            variant="navy"
            onPress={() => router.push('/(main)/journal')}
          />
          <PrimaryButton
            label={dict.voiceJournal.screenTitle}
            variant="sage"
            onPress={() => router.push('/(main)/journal')}
          />
        </View>
      </GlassFocalCard>

      <WarmSurfaceCard>
        <Text style={styles.cardHeading}>{dict.resources.screenTitle}</Text>
        <View style={styles.actionRow}>
          <PrimaryButton
            label={dict.resources.breathingTab}
            variant="warm"
            onPress={() => router.push('/(main)/resources')}
          />
          <PrimaryButton
            label={dict.resources.therapistDirectoryTitle}
            variant="navy"
            onPress={() => router.push('/(main)/resources')}
          />
        </View>
      </WarmSurfaceCard>

      <NonClinicalBanner message={dict.insights.nonClinicalReminder} />

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void handleConfirmEmergencyCall();
        }}
        onCancel={() => {
          emergencyService.cancelEmergencyCall();
          setEmergencyModalVisible(false);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardHeading: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.sm,
  },
  quoteText: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.deepNavy,
    marginVertical: SPACING.md,
  },
  actionRow: {
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
});
