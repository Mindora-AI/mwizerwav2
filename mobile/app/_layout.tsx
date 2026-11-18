/**
 * Root layout — Clash Display + calm navy canvas.
 */

import type { JSX } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BRAND_PALETTE, FONT_FAMILIES } from '../src/shared/theme/tokens.ts';

export default function RootLayout(): JSX.Element {
  const [fontsLoaded] = useFonts({
    [FONT_FAMILIES.displayRegular]: require('../assets/fonts/ClashDisplay-Regular.ttf'),
    [FONT_FAMILIES.displayMedium]: require('../assets/fonts/ClashDisplay-Medium.ttf'),
    [FONT_FAMILIES.displaySemibold]: require('../assets/fonts/ClashDisplay-Semibold.ttf'),
    [FONT_FAMILIES.displayBold]: require('../assets/fonts/ClashDisplay-Bold.ttf'),
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingGate}>
        <ActivityIndicator color={BRAND_PALETTE.warmBeige} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: BRAND_PALETTE.deepNavy },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding/index" />
        <Stack.Screen name="authentication/lock" />
        <Stack.Screen name="(main)" />
      </Stack>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingGate: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
