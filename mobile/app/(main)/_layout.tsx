import type { JSX } from 'react';
import { Tabs } from 'expo-router';
import { BRAND_PALETTE, SELECTIVE_GLASS_SURFACES } from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

export default function MainTabsLayout(): JSX.Element {
  const dict = globalAppStore.getTranslations();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: SELECTIVE_GLASS_SURFACES.floatingNav,
        tabBarActiveTintColor: BRAND_PALETTE.deepNavy,
        tabBarInactiveTintColor: BRAND_PALETTE.coolGray,
      }}
    >
      <Tabs.Screen name="index" options={{ title: dict.navigation.home }} />
      <Tabs.Screen name="journal" options={{ title: dict.navigation.journal }} />
      <Tabs.Screen name="insights" options={{ title: dict.navigation.insights }} />
      <Tabs.Screen name="resources" options={{ title: dict.navigation.resources }} />
      <Tabs.Screen name="settings" options={{ title: dict.navigation.settings }} />
    </Tabs>
  );
}
