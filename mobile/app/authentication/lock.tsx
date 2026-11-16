/**
 * Mwizerwa AI — Biometric Vault Lock Screen (Section 1.2 & Section 9).
 */

import { useState, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { toUserFacingError } from '../../src/core/errors/appErrors.ts';
import {
  Emergency114ConfirmationModal,
  ErrorRecoveryBanner,
  GlassFocalCard,
  PrimaryButton,
  ScreenContainer,
} from '../../src/shared/components/DesignSystem.tsx';
import { EditorialIllustration } from '../../src/shared/components/EditorialIllustrations.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';

export default function BiometricLockScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();
  const [authError, setAuthError] = useState<string | null>(null);
  const [emergencyVisible, setEmergencyVisible] = useState<boolean>(false);

  const handleBiometricUnlock = async (): Promise<void> => {
    setAuthError(null);
    try {
      await store.biometricService.authenticateAndUnlock(dict.auth.unlockWithBiometrics);
      store.setSessionLocked(false);
      router.replace('/(main)');
    } catch (err) {
      const friendly = toUserFacingError(err, state.language);
      setAuthError(friendly.userMessage);
    }
  };

  return (
    <ScreenContainer
      overline="ENCRYPTED DEVICE VAULT"
      title={dict.auth.lockedTitle}
      subtitle={dict.auth.lockedSubtitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {authError ? <ErrorRecoveryBanner message={authError} /> : null}

      <EditorialIllustration variant="privacy-vault" />

      <GlassFocalCard>
        <Text style={styles.description}>{dict.auth.lockedSubtitle}</Text>
        <View style={styles.unlockWrap}>
          <PrimaryButton
            label={dict.auth.unlockWithBiometrics}
            icon="lock"
            variant="navy"
            onPress={() => {
              void handleBiometricUnlock();
            }}
          />
        </View>
      </GlassFocalCard>

      <Emergency114ConfirmationModal
        visible={emergencyVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void store.emergencyService.confirmAndOpenDialer(true, state.language);
          setEmergencyVisible(false);
        }}
        onCancel={() => setEmergencyVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.sm,
  },
  unlockWrap: {
    marginTop: SPACING.xs,
  },
});
