/**
 * Biometric-first vault lock — fingerprint / face as primary login.
 */

import { useEffect, useState, type JSX } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { toUserFacingError } from '../../src/core/errors/appErrors.ts';
import {
  Emergency114ConfirmationModal,
  ErrorRecoveryBanner,
  GlassFocalCard,
  PrimaryButton,
  ScreenContainer,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';

export default function BiometricLockScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();
  const [authError, setAuthError] = useState<string | null>(null);
  const [emergencyVisible, setEmergencyVisible] = useState<boolean>(false);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);

  const handleBiometricUnlock = async (): Promise<void> => {
    if (isAuthenticating) {
      return;
    }
    setAuthError(null);
    setIsAuthenticating(true);
    try {
      await store.biometricService.authenticateAndUnlock(dict.auth.useFingerprint);
      store.setSessionLocked(false);
      void store.syncWithBackend('unlock');
      router.replace('/(main)');
    } catch (err) {
      const friendly = toUserFacingError(err, state.language);
      setAuthError(friendly.userMessage);
    } finally {
      setIsAuthenticating(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void handleBiometricUnlock();
    }, 400);
    return () => clearTimeout(timer);
    // Prompt once on mount as primary login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ScreenContainer
      overline={dict.auth.vaultOverline}
      title={dict.auth.lockedTitle}
      subtitle={dict.auth.lockedSubtitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {authError ? <ErrorRecoveryBanner message={authError} /> : null}

      <GlassFocalCard>
        <View style={styles.lockStage}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={dict.auth.useFingerprint}
            onPress={() => {
              void handleBiometricUnlock();
            }}
            style={styles.fingerprintOrb}
          >
            <AppIcon name="lock" size={36} color={BRAND_PALETTE.deepNavy} />
          </Pressable>
          <Text style={styles.primaryHint}>{dict.auth.useFingerprint}</Text>
          <Text style={styles.description}>{dict.auth.lockedSubtitle}</Text>
        </View>

        <View style={styles.unlockWrap}>
          <PrimaryButton
            label={
              isAuthenticating ? dict.common.loading : dict.auth.unlockWithBiometrics
            }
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
  lockStage: {
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.lg,
  },
  fingerprintOrb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: BRAND_PALETTE.sandMuted,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryHint: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    textAlign: 'center',
  },
  description: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.inkMuted,
    textAlign: 'center',
    paddingHorizontal: SPACING.sm,
  },
  unlockWrap: {
    marginTop: SPACING.sm,
  },
});
