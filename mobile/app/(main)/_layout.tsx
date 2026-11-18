/**
 * Calm floating glass bottom navigation.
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
        sceneStyle: { backgroundColor: BRAND_PALETTE.deepNavy },
        tabBarStyle: {
          ...SELECTIVE_GLASS_SURFACES.floatingNav,
          height: 66,
          paddingTop: 8,
          paddingBottom: 10,
          marginHorizontal: 16,
          marginBottom: 14,
          position: 'absolute',
        },
        tabBarLabelStyle: {
          ...TYPOGRAPHY_SCALE.smallLabel,
          fontSize: 10,
          marginTop: 2,
        },
        tabBarActiveTintColor: BRAND_PALETTE.warmBeige,
        tabBarInactiveTintColor: 'rgba(245, 240, 232, 0.42)',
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
              color={focused ? BRAND_PALETTE.warmBeige : 'rgba(245, 240, 232, 0.42)'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="conversation"
        options={{
          title: dict.navigation.conversation,
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="message"
              size={20}
              color={focused ? BRAND_PALETTE.warmBeige : 'rgba(245, 240, 232, 0.42)'}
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
              color={focused ? BRAND_PALETTE.warmBeige : 'rgba(245, 240, 232, 0.42)'}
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
              name="wind"
              size={20}
              color={focused ? BRAND_PALETTE.warmBeige : 'rgba(245, 240, 232, 0.42)'}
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
              color={focused ? BRAND_PALETTE.warmBeige : 'rgba(245, 240, 232, 0.42)'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          href: null,
          title: dict.navigation.community,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: null,
          title: dict.navigation.settings,
        }}
      />
    </Tabs>
  );
}
