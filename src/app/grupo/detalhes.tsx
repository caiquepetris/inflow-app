import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, Button, EmptyState, Header, Muted, Row, Screen, SectionLabel, ToggleRow } from '@/components/ui';
import { useStore } from '@/store';
import { space, useThemedStyles } from '@/theme';

export default function GrupoDetalhes() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, groupLimit, leaveGroup, updateSettings } = useStore();
  const group = data.groups.find((g) => g.id === id);
  const s = useThemedStyles((p) => ({
    name: { fontSize: 16, fontWeight: '600', color: p.text },
    role: { fontSize: 13, color: p.textMuted },
  }));

  if (!group) {
    return (
      <Screen>
        <Header title="Grupo" />
        <EmptyState title="Grupo não encontrado" />
      </Screen>
    );
  }

  const typeLabel =
    group.type === 'public' ? 'Público' : group.type === 'password' ? 'Privado, com senha' : 'Privado, com aprovação';
  const ephemeralLabel =
    group.ephemeral === 'off' ? 'Mensagens efêmeras desativadas' : `Mensagens somem em ${group.ephemeral === '24h' ? '24 horas' : '7 dias'}`;

  function leave() {
    Alert.alert('Sair do grupo', `Sair de "${group!.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          leaveGroup(group!.id);
          router.dismissAll();
        },
      },
    ]);
  }

  return (
    <Screen footer={group.joined ? <Button label="Sair do grupo" variant="secondary" onPress={leave} /> : undefined}>
      <Header title={group.name} />
      <Muted>
        {typeLabel} · {group.members.length}/{groupLimit} membros · {ephemeralLabel}
      </Muted>
      <SectionLabel>Membros</SectionLabel>
      <View style={{ gap: space.md }}>
        {group.members.slice(0, 20).map((m) => (
          <Row key={m.id}>
            <Avatar name={m.name} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{m.name}</Text>
              <Text style={s.role}>{m.role}</Text>
            </View>
          </Row>
        ))}
        {group.members.length > 20 ? <Muted>+ {group.members.length - 20} membros</Muted> : null}
      </View>
      {group.joined ? (
        <ToggleRow
          label="Mostrar minha sessão no grupo"
          value={data.settings.sessionVisibleInGroups}
          onChange={(v) => updateSettings({ sessionVisibleInGroups: v })}
        />
      ) : null}
    </Screen>
  );
}
