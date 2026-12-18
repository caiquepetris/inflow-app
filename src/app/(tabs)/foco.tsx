import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { Button, Card, Chip, EmptyState, Muted, Screen, SectionLabel, Segmented, Title } from '@/components/ui';
import { useStore } from '@/store';
import { POMODORO_SECONDS, useFocus } from '@/store/focus';
import { formatClock } from '@/lib/format';
import type { FocusMethod } from '@/types';
import { space, useTheme, useThemedStyles } from '@/theme';

const SIZE = 240;
const STROKE = 10;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

export default function Foco() {
  const router = useRouter();
  const { data } = useStore();
  const focus = useFocus();
  const t = useTheme();
  const [disciplineId, setDisciplineId] = useState<string | null>(data.disciplines[0]?.id ?? null);
  const [method, setMethod] = useState<FocusMethod>('pomodoro');
  const s = useThemedStyles((p) => ({
    center: { alignItems: 'center', justifyContent: 'center', marginVertical: space.lg },
    time: { position: 'absolute', fontSize: 48, fontWeight: '800', color: p.text, fontVariant: ['tabular-nums'] },
    sub: { position: 'absolute', top: SIZE / 2 + 34, fontSize: 14, color: p.textMuted },
    row: { flexDirection: 'row', gap: space.md },
    banner: { gap: 4 },
    bannerTitle: { fontSize: 15, fontWeight: '700', color: p.text },
  }));

  const running = !!focus.active;
  const shownSeconds = running
    ? (focus.remaining ?? focus.elapsed)
    : method === 'pomodoro'
      ? POMODORO_SECONDS
      : 0;
  const progress = running && focus.active?.method === 'pomodoro' ? 1 - (focus.remaining ?? 0) / POMODORO_SECONDS : 0;
  const activeDiscipline = data.disciplines.find((d) => d.id === (running ? focus.active?.disciplineId : disciplineId));

  function end() {
    focus.finish(false);
    router.push('/foco/resumo');
  }

  return (
    <Screen>
      <Title>Foco</Title>

      {!running ? (
        <>
          <SectionLabel>Disciplina</SectionLabel>
          {data.disciplines.length === 0 ? (
            <EmptyState title="Sem disciplinas" text="Você pode estudar em modo livre sem escolher uma disciplina." />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {data.disciplines.map((d) => (
                <Chip key={d.id} label={d.name} active={d.id === disciplineId} onPress={() => setDisciplineId(d.id)} />
              ))}
              <Chip label="Livre" active={disciplineId === null} onPress={() => setDisciplineId(null)} />
            </View>
          )}
          <Segmented
            value={method}
            onChange={setMethod}
            options={[
              { value: 'pomodoro', label: 'Pomodoro' },
              { value: 'livre', label: 'Livre' },
            ]}
          />
        </>
      ) : (
        <Muted>{activeDiscipline?.name ?? 'Sessão livre'} · {focus.active?.method === 'pomodoro' ? 'Pomodoro' : 'Livre'}</Muted>
      )}

      <View style={s.center}>
        <Svg width={SIZE} height={SIZE} accessibilityElementsHidden>
          <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={t.border} strokeWidth={STROKE} fill="none" />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            stroke={t.primary}
            strokeWidth={STROKE}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${C} ${C}`}
            strokeDashoffset={C * (1 - progress)}
            rotation={-90}
            origin={`${SIZE / 2}, ${SIZE / 2}`}
          />
        </Svg>
        <Text style={s.time} accessibilityLabel={`Tempo ${formatClock(shownSeconds)}`}>
          {formatClock(shownSeconds)}
        </Text>
        {focus.paused ? <Text style={s.sub}>Pausado</Text> : null}
      </View>

      {running ? (
        <>
          <View style={s.row}>
            <Button
              label={focus.paused ? 'Retomar' : 'Pausar'}
              variant="secondary"
              onPress={focus.togglePause}
              style={{ flex: 1 }}
            />
            <Button label="Encerrar" variant="danger" onPress={end} style={{ flex: 1 }} />
          </View>
          <Card style={s.banner}>
            <Text style={s.bannerTitle}>Modo foco ativo.</Text>
            <Muted>Apps fora da lista permitida ficam bloqueados. Para liberar, encerre a sessão.</Muted>
            <Muted>Permitidos: {data.allowedApps.join(' · ') || 'nenhum'}</Muted>
          </Card>
        </>
      ) : (
        <>
          <Button label="Iniciar foco" onPress={() => focus.start(disciplineId, method)} />
          <Card onPress={() => router.push('/foco/apps')}>
            <Text style={s.bannerTitle}>Apps permitidos</Text>
            <Muted>{data.allowedApps.join(' · ') || 'Nenhum app permitido'}</Muted>
          </Card>
        </>
      )}
      <Pressable accessibilityRole="none" style={{ height: 1 }} />
    </Screen>
  );
}
