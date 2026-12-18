import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

/** Splash + decisão de rota: onboarding → conta → app. */
export default function Splash() {
  const { hydrated, data, meta } = useStore();
  const t = useTheme();
  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMinTimePassed(true), 900);
    return () => clearTimeout(id);
  }, []);

  if (!hydrated || !minTimePassed) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text
          accessibilityRole="header"
          style={{ fontSize: 40, fontWeight: '800', letterSpacing: -1, color: t.primary }}
        >
          InFlow
        </Text>
      </View>
    );
  }

  if (data.user) return <Redirect href="/(tabs)/disciplinas" />;
  if (!meta.onboardingSeen) return <Redirect href="/(onboarding)/welcome" />;
  return <Redirect href="/(auth)/login" />;
}
