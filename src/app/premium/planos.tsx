import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Muted, Row, Screen, Segmented, Title } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import type { Billing } from '@/types';
import { space, useTheme, useThemedStyles } from '@/theme';

const PRICES = {
  annual: { price: 'R$ 119,90', per: '/ano', note: 'Equivale a R$ 9,99 por mês', after: 'Depois R$ 119,90 por ano. Cancele quando quiser.' },
  // Valor mensal assumido (9,99 ÷ 0,67). Ajuste quando o preço oficial for definido.
  monthly: { price: 'R$ 14,90', per: '/mês', note: 'Cobrança mensal', after: 'Depois R$ 14,90 por mês. Cancele quando quiser.' },
} as const;

const PREMIUM = ['Disciplinas ilimitadas', 'Cards com IA sem limite', 'Grupos de até 1.000 membros', 'Relatórios completos e exportação'];
const FREE = ['Até 20 disciplinas', '5 cards com IA por dia', 'Grupos de até 30 membros', 'Relatórios semanais e mensais'];

export default function Planos() {
  const router = useRouter();
  const { isPremium, setPlan } = useStore();
  const t = useTheme();
  const [billing, setBilling] = useState<Billing>('annual');
  const s = useThemedStyles((p) => ({
    close: { alignSelf: 'flex-end', width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -12 },
    badge: { alignSelf: 'flex-start', backgroundColor: p.tint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { color: p.primary, fontSize: 12, fontWeight: '700' },
    planName: { fontSize: 20, fontWeight: '800', color: p.text },
    price: { fontSize: 30, fontWeight: '800', color: p.text },
    per: { fontSize: 15, color: p.textMuted },
    item: { fontSize: 15, color: p.text, flex: 1 },
  }));

  function start() {
    if (__DEV__) {
      // Desenvolvimento: ativa o plano localmente para testar os limites.
      setPlan('premium', billing);
      router.back();
      return;
    }
    Alert.alert('Em breve', 'A assinatura pela Google Play será ativada junto com a integração de cobrança.');
  }

  const p = PRICES[billing];

  return (
    <Screen
      footer={
        isPremium ? undefined : (
          <>
            <Button label="Começar 7 dias grátis" onPress={start} />
            <Muted style={{ textAlign: 'center' }}>{p.after}</Muted>
            <Pressable
              accessibilityRole="button"
              onPress={() => Alert.alert('Restaurar compra', 'Nenhuma compra encontrada nesta conta.')}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ color: t.primary, fontWeight: '600', textAlign: 'center' }}>Restaurar compra</Text>
            </Pressable>
          </>
        )
      }
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Fechar" style={s.close} onPress={() => router.back()}>
        <Icon name="close" color={t.text} />
      </Pressable>
      <Title sub="Escolha o plano que acompanha a sua rotina.">Estude sem limites</Title>
      <Segmented
        value={billing}
        onChange={setBilling}
        options={[
          { value: 'monthly', label: 'Mensal' },
          { value: 'annual', label: 'Anual · 33% off' },
        ]}
      />
      <Card selected>
        <View style={s.badge}><Text style={s.badgeText}>Mais escolhido</Text></View>
        <Text style={[s.planName, { marginTop: space.sm }]}>Premium</Text>
        <Row style={{ alignItems: 'baseline', gap: 4 }}>
          <Text style={s.price}>{p.price}</Text>
          <Text style={s.per}>{p.per}</Text>
        </Row>
        <Muted>{p.note}</Muted>
        <View style={{ gap: space.sm, marginTop: space.md }}>
          {PREMIUM.map((x) => (
            <Row key={x}><Icon name="check" size={18} color={t.primary} strokeWidth={2.6} /><Text style={s.item}>{x}</Text></Row>
          ))}
        </View>
      </Card>
      <Card>
        <Text style={s.planName}>Grátis</Text>
        <Text style={s.price}>R$ 0</Text>
        <View style={{ gap: space.sm, marginTop: space.md }}>
          {FREE.map((x) => (
            <Row key={x}><Icon name="check" size={18} color={t.textMuted} strokeWidth={2.6} /><Text style={s.item}>{x}</Text></Row>
          ))}
        </View>
      </Card>
      <Muted style={{ textAlign: 'center' }}>Cronômetro, modo foco e tarefas são sempre grátis.</Muted>
    </Screen>
  );
}
