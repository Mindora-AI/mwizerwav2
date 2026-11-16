import { useEffect, type JSX } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { BRAND_PALETTE, TYPOGRAPHY_SCALE } from '../src/shared/theme/tokens.ts';
import { globalAppStore } from '../src/store/appStore.ts';

export default function EntryGateScreen(): JSX.Element {
  const router = useRouter();
  const state = globalAppStore.getState();
  const dict = globalAppStore.getTranslations();

  useEffect(() => {
    if (!state.isOnboardingCompleted) {
      router.replace('/onboarding');
      return;
    }
    if (state.isSessionLocked) {
      router.replace('/authentication/lock');
      return;
    }
    router.replace('/(main)');
  }, [router, state.isOnboardingCompleted, state.isSessionLocked]);

  return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator color={BRAND_PALETTE.deepNavy} size="large" />
      <Text style={styles.subtitle}>{dict.common.loading}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.offWhite,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.deepNavy,
    marginTop: 12,
  },
});
