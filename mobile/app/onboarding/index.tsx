/**
 * Journey A: First-Time User Onboarding Screen (Section 1.1 & Journey A).
 * Explains:
 * - What Mwizerwa AI does
 * - How journaling works
 * - How user data is protected (SQLCipher AES-256)
 * - How offline functionality works
 * - What sentiment analysis means (Non-clinical mock preview)
 * - Why Mwizerwa is not a replacement for professional care & Rwanda 114 emergency support
 * - Enters application without creating a cloud account.
 */

import { useState, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { SupportedLanguage } from '../../src/localization/types.ts';
import {
  Emergency114ConfirmationModal,
  NonClinicalBanner,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

export default function OnboardingScreen(): JSX.Element {
  const router = useRouter();
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(
    globalAppStore.getState().language,
  );
  const [biometricsEnabled, setBiometricsEnabled] = useState<boolean>(true);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState<boolean>(false);

  const dict = globalAppStore.getTranslations();

  const handleSelectLanguage = (lang: SupportedLanguage): void => {
    setSelectedLang(lang);
    globalAppStore.setLanguage(lang);
  };

  const handleCompleteOnboarding = (): void => {
    globalAppStore.completeOnboarding();
    router.replace('/(main)');
  };

  return (
    <ScreenContainer
      title={dict.onboarding.welcomeTitle}
      subtitle={dict.common.philosophy}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalOpen(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.onboarding.selectLanguagePrompt}</Text>
        <View style={styles.languageRow}>
          <PrimaryButton
            label="Ikinyarwanda"
            variant={selectedLang === 'rw' ? 'navy' : 'warm'}
            onPress={() => handleSelectLanguage('rw')}
          />
          <PrimaryButton
            label="English"
            variant={selectedLang === 'en' ? 'navy' : 'warm'}
            onPress={() => handleSelectLanguage('en')}
          />
          <PrimaryButton
            label="Français"
            variant={selectedLang === 'fr' ? 'navy' : 'warm'}
            onPress={() => handleSelectLanguage('fr')}
          />
        </View>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.onboarding.howJournalingWorksTitle}</Text>
        <Text style={styles.bodyText}>{dict.onboarding.howJournalingWorksBody}</Text>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.onboarding.privacyProtectionTitle}</Text>
        <Text style={styles.bodyText}>{dict.onboarding.privacyProtectionBody}</Text>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.onboarding.offlineFirstTitle}</Text>
        <Text style={styles.bodyText}>{dict.onboarding.offlineFirstBody}</Text>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.onboarding.sentimentExplanationTitle}</Text>
        <Text style={styles.bodyText}>{dict.onboarding.sentimentExplanationBody}</Text>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.onboarding.setupBiometricsPrompt}</Text>
        <View style={styles.biometricRow}>
          <PrimaryButton
            label={biometricsEnabled ? dict.common.confirm : dict.common.skipOptional}
            variant={biometricsEnabled ? 'sage' : 'warm'}
            onPress={() => setBiometricsEnabled(!biometricsEnabled)}
          />
        </View>
      </WarmSurfaceCard>

      <NonClinicalBanner message={dict.onboarding.nonClinicalDisclaimerBody} />

      <PrimaryButton
        label={dict.onboarding.enterWithoutAccountCta}
        variant="navy"
        onPress={handleCompleteOnboarding}
      />

      <Emergency114ConfirmationModal
        visible={emergencyModalOpen}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => setEmergencyModalOpen(false)}
        onCancel={() => setEmergencyModalOpen(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.xs,
  },
  bodyText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  languageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  biometricRow: {
    marginTop: SPACING.sm,
  },
});
