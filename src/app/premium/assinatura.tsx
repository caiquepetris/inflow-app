import React from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Divider, Header, LinkRow, Muted, Row, Screen } from '@/components/ui';
import { useStore } from '@/store';
import { addDays, formatDateLong } from '@/lib/format';
import { space, useThemedStyles } from '@/theme';

export default function Assinatura() {
  const router = useRouter();
  const { data, isPremium, setPlan } = useStore();
  const s = useThemedStyles((p) => ({
    h: { fontSize: 18, fontWeight: '800', color: p.text },
    badge: { backgroundColor: p.tint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { color: p.primary, fontWeight: '700', fontSize: 12 },
    price: { fontSize: 15, color: p.text, marginTop: space.sm },
  }));

  const annual = data.billing === 'annual';
  const renews = addDays(new Date(), annual ? 365 : 30);

  function cancel() {
    Alert.alert('Cancelar assinatura', 'Você mantém o acesso até o fim do período pago. A cobrança é gerenciada pela Google Play.', [
      { text: 'Voltar', style: 'cancel' },
      {
        text: 'Abrir Google Play',
        onPress: () => Linking.openURL('https://play.google.com/store/account/subscriptions').catch(() => {}),
      },
      ...(__DEV__
        ? [{ text: 'Voltar ao Grátis (dev)', style: 'destructive' as const, onPress: () => { setPlan('free'); router.back(); } }]
        : []),
    ]);
  }

  return (
    <Screen>
      <Header title="Assinatura" />
      {!isPremium ? (
        <>
          <Muted>Você está no plano Grátis.</Muted>
          <Button label="Ver planos" onPress={() => router.replace('/premium/planos')} />
        </>
      ) : (
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={s.h}>Premium · {annual ? 'Anual' : 'Mensal'}</Text>
              <View style={s.badge}><Text style={s.badgeText}>Ativo</Text></View>
            </Row>
            <Text style={s.price}>{annual ? 'R$ 119,90 por ano' : 'R$ 14,90 por mês'}</Text>
            <Muted>Renova em {formatDateLong(renews)}</Muted>
          </Card>
          <View>
            <LinkRow label="Alterar plano" onPress={() => router.push('/premium/planos')} />
            <Divider />
            <LinkRow label="Forma de pagamento" value="Google Play" />
            <Divider />
            <LinkRow label="Restaurar compra" onPress={() => Alert.alert('Restaurar compra', 'Compra verificada.')} />
          </View>
          <Muted>A cobrança é feita pela Google Play. Você também pode gerenciar ou cancelar por lá.</Muted>
          <Button label="Cancelar assinatura" variant="secondary" onPress={cancel} />
          <Muted>Você mantém o acesso até o fim do período pago.</Muted>
        </>
      )}
    </Screen>
  );
}
