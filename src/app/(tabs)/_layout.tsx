import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useT, type TKey } from '@/i18n';
import { colors } from '@/theme';

const TABS: { name: string; title: TKey; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { name: 'index', title: 'tab.home', icon: 'home' },
  { name: 'doctor', title: 'tab.doctor', icon: 'medkit' },
  { name: 'cart', title: 'tab.cart', icon: 'cart' },
  { name: 'khata', title: 'tab.khata', icon: 'book' },
  { name: 'profile', title: 'tab.profile', icon: 'person' },
];

export default function TabLayout() {
  const t = useT();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 13 },
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.onPrimary,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarIcon: ({ color }) => <Ionicons name={tab.icon} size={26} color={color as string} />,
          }}
        />
      ))}
    </Tabs>
  );
}
