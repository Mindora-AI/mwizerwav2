import type { JSX } from 'react';
import { Stack } from 'expo-router';
import { BRAND_PALETTE } from '../src/shared/theme/tokens.ts';

export default function RootLayout(): JSX.Element {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BRAND_PALETTE.offWhite },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding/index" />
      <Stack.Screen name="authentication/lock" />
      <Stack.Screen name="(main)" />
    </Stack>
  );
}
