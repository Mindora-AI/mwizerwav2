/**
 * Quiet splash on soft navy.
 */

import { useEffect, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppIcon } from '../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../src/shared/hooks/useAppStore.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SEMANTIC_COLORS,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../src/shared/theme/tokens.ts';

export default function EntryGateScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict } = useAppStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!state.isOnboardingCompleted) {
        router.replace('/onboarding');
        return;
      }
      if (state.isSessionLocked) {
        router.replace('/authentication/lock');
        return;
      }
      router.replace('/(main)');
    }, 180);
    return () => clearTimeout(timer);
  }, [router, state.isOnboardingCompleted, state.isSessionLocked]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.brandOrb}>
        <AppIcon name="sparkles" size={28} color={BRAND_PALETTE.deepNavy} />
      </View>
      <Text style={styles.brandTitle}>{dict.common.appName}</Text>
      <Text style={styles.philosophyText}>{dict.common.philosophy}</Text>
      <View style={styles.vaultBadge}>
        <AppIcon name="shield-check" size={13} color={BRAND_PALETTE.warmBeige} />
        <Text style={styles.vaultBadgeText}>{dict.common.offlineReadyBadge}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  brandOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BRAND_PALETTE.warmBeige,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  brandTitle: {
    ...TYPOGRAPHY_SCALE.largeHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  philosophyText: {
    ...TYPOGRAPHY_SCALE.body,
    color: 'rgba(245, 240, 232, 0.62)',
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  vaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 240, 232, 0.12)',
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.border.glassLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
  },
  vaultBadgeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.warmBeige,
  },
});
