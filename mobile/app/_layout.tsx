/**
 * Root layout — Clash Display + themed navy/beige canvas.
 */

import type { JSX } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useAppTheme } from '../src/shared/theme/ThemeProvider.tsx';
import { BRAND_PALETTE, FONT_FAMILIES } from '../src/shared/theme/tokens.ts';

function ThemedNavigation(): JSX.Element {
  const theme = useAppTheme();
  return (
    <>
      <StatusBar style={theme.statusBarStyle} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.canvas },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding/index" />
        <Stack.Screen name="authentication/lock" />
        <Stack.Screen name="(main)" />
      </Stack>
    </>
  );
}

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
      <ThemeProvider>
        <ThemedNavigation />
      </ThemeProvider>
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
