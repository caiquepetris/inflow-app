import React from 'react';
import { Tabs } from 'expo-router';
import { Icon, IconName } from '@/components/Icon';
import { useTheme } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'disciplinas', title: 'Disciplinas', icon: 'book' },
  { name: 'foco', title: 'Foco', icon: 'clock' },
  { name: 'relatorios', title: 'Relatórios', icon: 'chart' },
  { name: 'grupos', title: 'Grupos', icon: 'users' },
  { name: 'perfil', title: 'Perfil', icon: 'user' },
];

export const unstable_settings = { initialRouteName: 'disciplinas' };

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.textMuted,
        tabBarStyle: { backgroundColor: t.bg, borderTopColor: t.border, height: 64, paddingTop: 6, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => <Icon name={tab.icon} size={24} color={String(color)} />,
          }}
        />
      ))}
    </Tabs>
  );
}
