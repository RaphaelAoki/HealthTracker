import { Tabs } from 'expo-router';
import React from 'react';

import { Colors } from '@/constants/theme';
import { HapticTab } from '@/src/components/haptic-tab';
import { IconSymbol } from '@/src/components/ui/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: true,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Peso',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="scalemass.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Exames',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="cross.vial.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="test"
        options={{
          title: 'Resumo',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="chart.bar.fill" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
