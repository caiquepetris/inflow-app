import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Screen, Title } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { radius, space, useTheme, useThemedStyles } from '@/theme';

const STEPS = [
  { n: '1', title: 'Cronômetro por disciplina', text: 'Registre cada sessão e veja sua evolução.' },
  { n: '2', title: 'Foco sem distrações', text: 'Durante a sessão, apps fora da sua lista ficam bloqueados.' },
  { n: '3', title: 'Metas e sequência', text: 'Defina metas de tempo e mantenha seus dias seguidos.' },
];

export default function Explicacao() {
  const router = useRouter();
  const { completeOnboarding } = useStore();
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    step: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
    badge: {
      width: 36, height: 36, borderRadius: radius.pill, backgroundColor: p.tint,
      alignItems: 'center', justifyContent: 'center',
    },
    badgeText: { color: p.primary, fontWeight: '800', fontSize: 16 },
    stepTitle: { fontSize: 17, fontWeight: '700', color: p.text },
    stepText: { fontSize: 15, color: p.textMuted, marginTop: 2, lineHeight: 21 },
    footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
    footerText: { color: p.textMuted, fontSize: 15 },
    link: { color: p.primary, fontWeight: '700', fontSize: 15, paddingVertical: 12 },
  }));

  const go = (path: '/(auth)/signup' | '/(auth)/login') => {
    completeOnboarding();
    router.replace(path);
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Criar minha conta" onPress={() => go('/(auth)/signup')} />
          <View style={s.footerRow}>
            <Text style={s.footerText}>Já tem uma conta?</Text>
            <Pressable accessibilityRole="link" onPress={() => go('/(auth)/login')}>
              <Text style={s.link}>Entrar</Text>
            </Pressable>
          </View>
        </>
      }
    >
      <View style={{ height: space.xl }} />
      <Icon name="zap" size={36} color={t.primary} />
      <Title>Seu estudo, em três passos.</Title>
      <View style={{ gap: space.xl, marginTop: space.md }}>
        {STEPS.map((st) => (
          <View key={st.n} style={s.step}>
            <View style={s.badge}>
              <Text style={s.badgeText}>{st.n}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.stepTitle}>{st.title}</Text>
              <Text style={s.stepText}>{st.text}</Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
