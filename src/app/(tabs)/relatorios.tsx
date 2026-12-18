import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Button, Card, Chip, Muted, ProgressBar, Row, Screen, Segmented, Title } from '@/components/ui';
import { useStore } from '@/store';
import { formatDuration, formatGoal } from '@/lib/format';
import {
  buildBars,
  mostStudied,
  Range,
  secondsOnDay,
  sessionsInRange,
  streak,
  totalSeconds,
} from '@/lib/stats';
import { radius, space, useTheme, useThemedStyles } from '@/theme';

const GOALS = [30, 60, 90, 120, 180, 240];
const RANGE_TITLE: Record<Range, string> = {
  dia: 'Tempo total hoje',
  semana: 'Tempo total na semana',
  mes: 'Tempo total no mês',
};

export default function Relatorios() {
  const { data, updateSettings, isPremium } = useStore();
  const t = useTheme();
  const [range, setRange] = useState<Range>('semana');
  const [goalOpen, setGoalOpen] = useState(false);
  const s = useThemedStyles((p) => ({
    big: { fontSize: 36, fontWeight: '800', color: p.text, marginTop: 4 },
    chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 120, marginTop: space.lg, gap: 6 },
    barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 6 },
    barLabel: { fontSize: 12, color: p.textMuted, fontWeight: '600' },
    k: { fontSize: 13, color: p.textMuted },
    v: { fontSize: 20, fontWeight: '800', color: p.text, marginTop: 2 },
    goalText: { fontSize: 15, color: p.text, fontWeight: '600' },
    link: { color: p.primary, fontWeight: '700', fontSize: 15 },
    sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: p.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: space.xl, gap: space.lg,
    },
    sheetTitle: { fontSize: 18, fontWeight: '800', color: p.text },
  }));

  const inRange = sessionsInRange(data.sessions, range);
  const total = totalSeconds(inRange);
  const bars = buildBars(data.sessions, data.disciplines, range);
  const max = Math.max(1, ...bars.map((b) => b.seconds));
  const today = secondsOnDay(data.sessions, new Date());
  const goalSeconds = data.settings.dailyGoalMinutes * 60;
  const top = mostStudied(inRange, data.disciplines);
  const days = streak(data.sessions);

  return (
    <Screen>
      <Title>Relatórios</Title>
      <Segmented
        value={range}
        onChange={setRange}
        options={[
          { value: 'dia', label: 'Dia' },
          { value: 'semana', label: 'Semana' },
          { value: 'mes', label: 'Mês' },
        ]}
      />
      <Card>
        <Text style={s.k}>{RANGE_TITLE[range]}</Text>
        <Text style={s.big}>{formatDuration(total)}</Text>
        {bars.length === 0 ? (
          <Muted style={{ marginTop: space.md }}>Sem estudo registrado neste período.</Muted>
        ) : (
          <View style={s.chart} accessibilityLabel="Gráfico de tempo estudado">
            {bars.map((b, i) => (
              <View key={`${b.label}-${i}`} style={s.barCol}>
                <View
                  accessibilityLabel={`${b.label}: ${formatDuration(b.seconds)}`}
                  style={{
                    width: '70%',
                    maxWidth: 28,
                    height: Math.max(4, (b.seconds / max) * 90),
                    borderRadius: 6,
                    backgroundColor: b.highlight ? t.primary : t.tint,
                    borderWidth: b.highlight ? 0 : 1,
                    borderColor: t.border,
                  }}
                />
                <Text style={s.barLabel}>{b.label}</Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={s.k}>Meta diária</Text>
          <Text style={s.goalText}>
            {formatDuration(today)} de {formatGoal(data.settings.dailyGoalMinutes)}
          </Text>
        </Row>
        <View style={{ height: space.sm }} />
        <ProgressBar value={goalSeconds ? today / goalSeconds : 0} />
      </Card>

      <Row style={{ gap: space.md }}>
        <Card style={{ flex: 1 }}>
          <Text style={s.k}>Sequência</Text>
          <Text style={s.v}>
            {days} {days === 1 ? 'dia' : 'dias'}
          </Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={s.k}>Mais estudada</Text>
          <Text style={s.v} numberOfLines={1}>
            {top?.name ?? '—'}
          </Text>
        </Card>
      </Row>
      {!isPremium ? <Muted>No plano Grátis você vê relatórios semanais e mensais.</Muted> : null}
      <Pressable accessibilityRole="button" onPress={() => setGoalOpen(true)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text style={s.link}>Definir meta de tempo</Text>
      </Pressable>

      <Modal visible={goalOpen} transparent animationType="slide" onRequestClose={() => setGoalOpen(false)}>
        <Pressable style={s.sheetBg} onPress={() => setGoalOpen(false)} accessibilityLabel="Fechar">
          <Pressable style={s.sheet} onPress={() => {}}>
            <Text style={s.sheetTitle}>Meta diária</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {GOALS.map((g) => (
                <Chip
                  key={g}
                  label={formatGoal(g)}
                  active={g === data.settings.dailyGoalMinutes}
                  onPress={() => {
                    updateSettings({ dailyGoalMinutes: g });
                    setGoalOpen(false);
                  }}
                />
              ))}
            </View>
            <Button label="Cancelar" variant="ghost" onPress={() => setGoalOpen(false)} />
          </Pressable>
        </Pressable>
      </Modal>
      <View style={{ borderRadius: radius.sm }} />
    </Screen>
  );
}
