import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Muted, ProgressBar, Row, Screen } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { FREE_AI_CARDS_PER_DAY } from '@/lib/validators';
import { space, useTheme, useThemedStyles } from '@/theme';

export default function Limite() {
  const router = useRouter();
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    center: { alignItems: 'center', gap: space.md, marginTop: space.xxl },
    title: { fontSize: 22, fontWeight: '800', color: p.text, textAlign: 'center' },
    k: { fontSize: 14, color: p.textMuted },
    v: { fontSize: 14, fontWeight: '700', color: p.text },
  }));
  return (
    <Screen
      footer={
        <>
          <Button label="Ver planos" onPress={() => router.replace('/premium/planos')} />
          <Button label="Agora não" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <View style={s.center}>
        <Icon name="zap" size={40} color={t.warning} />
        <Text style={s.title} accessibilityRole="header">
          Você usou seus {FREE_AI_CARDS_PER_DAY} cards de hoje
        </Text>
        <Muted style={{ textAlign: 'center' }}>
          O limite do plano Grátis renova amanhã. No Premium, você gera quantos cards quiser.
        </Muted>
      </View>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={s.k}>Cards com IA hoje</Text>
          <Text style={s.v}>
            {FREE_AI_CARDS_PER_DAY} de {FREE_AI_CARDS_PER_DAY}
          </Text>
        </Row>
        <View style={{ height: space.sm }} />
        <ProgressBar value={1} color={t.warning} />
      </Card>
    </Screen>
  );
}
