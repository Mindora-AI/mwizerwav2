import { useState, type JSX } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Emergency114ConfirmationModal,
  ErrorRecoveryBanner,
  GlassFocalCard,
  PrimaryButton,
  ScreenContainer,
} from '../../src/shared/components/DesignSystem.tsx';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

export default function BiometricLockScreen(): JSX.Element {
  const router = useRouter();
  const dict = globalAppStore.getTranslations();
  const [authError, setAuthError] = useState<string | null>(null);
  const [emergencyVisible, setEmergencyVisible] = useState<boolean>(false);

  const handleBiometricUnlock = (): void => {
    setAuthError(null);
    globalAppStore.setSessionLocked(false);
    router.replace('/(main)');
  };

  return (
    <ScreenContainer
      title={dict.auth.lockedTitle}
      subtitle={dict.auth.lockedSubtitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {authError ? <ErrorRecoveryBanner message={authError} /> : null}
      <GlassFocalCard>
        <Text style={styles.description}>{dict.auth.lockedSubtitle}</Text>
        <PrimaryButton
          label={dict.auth.unlockWithBiometrics}
          variant="navy"
          onPress={handleBiometricUnlock}
        />
      </GlassFocalCard>

      <Emergency114ConfirmationModal
        visible={emergencyVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => setEmergencyVisible(false)}
        onCancel={() => setEmergencyVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.lg,
  },
});
