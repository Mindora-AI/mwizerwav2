import { useState, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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

export default function SettingsScreen(): JSX.Element {
  const state = globalAppStore.getState();
  const dict = globalAppStore.getTranslations();
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  const handleSwitchLanguage = (lang: SupportedLanguage): void => {
    globalAppStore.setLanguage(lang);
  };

  return (
    <ScreenContainer
      title={dict.navigation.settings}
      subtitle={dict.onboarding.privacyProtectionTitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <WarmSurfaceCard>
        <Text style={styles.cardHeading}>{dict.onboarding.selectLanguagePrompt}</Text>
        <View style={styles.langRow}>
          <PrimaryButton
            label="Ikinyarwanda"
            variant={state.language === 'rw' ? 'navy' : 'warm'}
            onPress={() => handleSwitchLanguage('rw')}
          />
          <PrimaryButton
            label="English"
            variant={state.language === 'en' ? 'navy' : 'warm'}
            onPress={() => handleSwitchLanguage('en')}
          />
          <PrimaryButton
            label="Français"
            variant={state.language === 'fr' ? 'navy' : 'warm'}
            onPress={() => handleSwitchLanguage('fr')}
          />
        </View>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <Text style={styles.cardHeading}>{dict.onboarding.privacyProtectionTitle}</Text>
        <Text style={styles.bodyText}>{dict.onboarding.privacyProtectionBody}</Text>
      </WarmSurfaceCard>

      <NonClinicalBanner message={dict.onboarding.nonClinicalDisclaimerBody} />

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
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.sm,
  },
  bodyText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
});
