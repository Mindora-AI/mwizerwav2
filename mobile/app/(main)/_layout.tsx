/**
 * Mwizerwa AI — Premium Selectively Glassmorphic Bottom Navigation (Section 10).
 *
 * Sections:
 * 1. Home (house)
 * 2. Journal (notebook)
 * 3. Insights (chart-line)
 * 4. Resources (book-open)
 * 5. Profile / Settings (sliders)
 */

import type { JSX } from 'react';
import { Tabs } from 'expo-router';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import {
  BRAND_PALETTE,
  SELECTIVE_GLASS_SURFACES,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

export default function MainTabsLayout(): JSX.Element {
  const { dict } = useAppStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          ...SELECTIVE_GLASS_SURFACES.floatingNav,
          height: 68,
          paddingTop: 8,
          paddingBottom: 10,
          marginHorizontal: 14,
          marginBottom: 12,
          position: 'absolute',
        },
        tabBarLabelStyle: {
          ...TYPOGRAPHY_SCALE.smallLabel,
          fontSize: 10,
          marginTop: 2,
        },
        tabBarActiveTintColor: BRAND_PALETTE.deepNavy,
        tabBarInactiveTintColor: BRAND_PALETTE.coolGray,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: dict.navigation.home,
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="home"
              size={20}
              color={focused ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.coolGray}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: dict.navigation.journal,
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="notebook"
              size={20}
              color={focused ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.coolGray}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: dict.navigation.insights,
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="chart-line"
              size={20}
              color={focused ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.coolGray}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          title: dict.navigation.resources,
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="book-open"
              size={20}
              color={focused ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.coolGray}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: dict.navigation.settings,
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="sliders"
              size={20}
              color={focused ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.coolGray}
            />
          ),
        }}
      />
    </Tabs>
  );
}
