import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Divider, Row, Screen } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { useFocus } from '@/store/focus';
import { formatClock } from '@/lib/format';
import { streak } from '@/lib/stats';
import { space, useTheme, useThemedStyles } from '@/theme';

export default function Resumo() {
  const router = useRouter();
  const { data } = useStore();
  const focus = useFocus();
  const t = useTheme();
  const sum = focus.summary;
  const s = useThemedStyles((p) => ({
    head: { alignItems: 'center', gap: space.sm, marginTop: space.xl },
    title: { fontSize: 26, fontWeight: '800', color: p.text },
    sub: { fontSize: 15, color: p.textMuted },
    time: { fontSize: 56, fontWeight: '800', color: p.primary, fontVariant: ['tabular-nums'], marginVertical: space.md },
    k: { fontSize: 15, color: p.textMuted },
    v: { fontSize: 15, fontWeight: '700', color: p.text },
  }));

  const discipline = data.disciplines.find((d) => d.id === sum?.disciplineId);
  const days = streak(data.sessions);

  const finish = () => {
    focus.clearSummary();
    router.replace('/(tabs)/foco');
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Concluir" onPress={finish} />
          <Button
            label="Iniciar outra sessão"
            variant="secondary"
            onPress={() => {
              focus.clearSummary();
              router.replace('/(tabs)/foco');
            }}
          />
        </>
      }
    >
      <View style={s.head}>
        <Icon name="check" size={40} color={t.success} strokeWidth={2.6} />
        <Text style={s.title} accessibilityRole="header">
          {sum?.completed ? 'Sessão concluída!' : 'Sessão encerrada'}
        </Text>
        <Text style={s.sub}>{sum?.completed ? 'Você manteve o foco.' : 'Seu tempo foi registrado.'}</Text>
        <Text style={s.time}>{formatClock(sum?.seconds ?? 0)}</Text>
      </View>
      <Card>
        {[
          ['Disciplina', discipline?.name ?? 'Livre'],
          ['Data', 'Hoje'],
          ['Método', sum?.method === 'pomodoro' ? 'Pomodoro' : 'Livre'],
          ['Sequência', `${days} ${days === 1 ? 'dia' : 'dias'}`],
        ].map(([k, v], i) => (
          <View key={k}>
            {i > 0 ? <Divider /> : null}
            <Row style={{ justifyContent: 'space-between', minHeight: 48 }}>
              <Text style={s.k}>{k}</Text>
              <Text style={s.v}>{v}</Text>
            </Row>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
