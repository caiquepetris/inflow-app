import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Muted, Screen } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { useFocus } from '@/store/focus';
import { formatClock } from '@/lib/format';
import { ALLOWED_APP_CATALOG } from '@/types';
import { radius, space, useTheme, useThemedStyles } from '@/theme';

export default function Bloqueado() {
  const router = useRouter();
  const { data } = useStore();
  const focus = useFocus();
  const t = useTheme();
  const discipline = data.disciplines.find((d) => d.id === focus.active?.disciplineId);
  const s = useThemedStyles((p) => ({
    header: { gap: 4 },
    head: { fontSize: 13, color: p.textMuted, fontWeight: '600' },
    sub: { fontSize: 16, color: p.text, fontWeight: '700' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, justifyContent: 'center' },
    tile: { width: 76, alignItems: 'center', gap: 6 },
    icon: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
    label: { fontSize: 12, color: p.textMuted, textAlign: 'center' },
    card: {
      borderRadius: radius.lg, backgroundColor: p.surfaceAlt, borderWidth: 1, borderColor: p.border,
      padding: space.xl, alignItems: 'center', gap: space.sm,
    },
    cardTitle: { fontSize: 18, fontWeight: '800', color: p.text },
  }));

  const tiles = [
    ...ALLOWED_APP_CATALOG.map((name) => ({ name, blocked: !data.allowedApps.includes(name) })),
    { name: 'InFlow', blocked: false },
  ];

  const timeLabel =
    focus.remaining != null ? `${formatClock(focus.remaining)} restantes` : `${formatClock(focus.elapsed)} em foco`;

  return (
    <Screen
      footer={
        <>
          <Button label="Voltar ao InFlow" onPress={() => router.back()} />
          <Button
            label="Encerrar sessão"
            variant="secondary"
            onPress={() => {
              focus.finish(false);
              router.replace('/foco/resumo');
            }}
          />
        </>
      }
    >
      <View style={s.header}>
        <Text style={s.head}>InFlow · Foco ativo</Text>
        <Text style={s.sub}>
          {discipline?.name ?? 'Sessão livre'} · {timeLabel}
        </Text>
      </View>
      <View style={s.grid}>
        {tiles.map((tile) => (
          <View key={tile.name} style={s.tile} accessibilityLabel={`${tile.name}${tile.blocked ? ', bloqueado' : ''}`}>
            <View
              style={[
                s.icon,
                { backgroundColor: tile.blocked ? t.surfaceAlt : t.tint, opacity: tile.blocked ? 0.55 : 1 },
              ]}
            >
              <Icon name={tile.blocked ? 'lock' : 'check'} size={24} color={tile.blocked ? t.textMuted : t.primary} />
            </View>
            <Text style={s.label} numberOfLines={2}>
              {tile.name}
            </Text>
          </View>
        ))}
      </View>
      <View style={s.card}>
        <Icon name="lock" size={28} color={t.danger} />
        <Text style={s.cardTitle}>Este app está bloqueado</Text>
        <Muted style={{ textAlign: 'center' }}>
          Você está em uma sessão de foco. Para liberar os apps, encerre a sessão.
        </Muted>
      </View>
    </Screen>
  );
}
