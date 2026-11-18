/**
 * Calm floating glass bottom navigation — theme aware.
 */

import type { JSX } from 'react';
import { Tabs } from 'expo-router';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { useAppTheme } from '../../src/shared/theme/ThemeProvider.tsx';
import { BORDER_RADIUS, SHADOWS, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';

export default function MainTabsLayout(): JSX.Element {
  const { dict } = useAppStore();
  const theme = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.canvas },
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderColor: theme.tabBarBorder,
          borderWidth: 1,
          borderRadius: BORDER_RADIUS.xl,
          height: 66,
          paddingTop: 8,
          paddingBottom: 10,
          marginHorizontal: 16,
          marginBottom: 14,
          position: 'absolute',
          ...SHADOWS.floating,
        },
        tabBarLabelStyle: {
          ...TYPOGRAPHY_SCALE.smallLabel,
          fontSize: 10,
          marginTop: 2,
        },
        tabBarActiveTintColor: theme.tabActive,
        tabBarInactiveTintColor: theme.tabInactive,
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
              color={focused ? theme.tabActive : theme.tabInactive}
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
              color={focused ? theme.tabActive : theme.tabInactive}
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
              color={focused ? theme.tabActive : theme.tabInactive}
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
              color={focused ? theme.tabActive : theme.tabInactive}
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
              color={focused ? theme.tabActive : theme.tabInactive}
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
