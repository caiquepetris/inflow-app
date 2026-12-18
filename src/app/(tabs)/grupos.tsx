import React, { useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Card, EmptyState, Input, Muted, Row, Screen, Title } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import type { Group } from '@/types';
import { radius, space, useTheme, useThemedStyles } from '@/theme';

const TYPE_LABEL = {
  public: 'Público',
  password: 'Privado, com senha',
  approval: 'Privado, com aprovação',
} as const;

export default function Grupos() {
  const router = useRouter();
  const { data, groupLimit, joinGroup } = useStore();
  const t = useTheme();
  const [query, setQuery] = useState('');
  const [passwordFor, setPasswordFor] = useState<Group | null>(null);
  const [password, setPassword] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const s = useThemedStyles((p) => ({
    name: { fontSize: 16, fontWeight: '700', color: p.text },
    meta: { fontSize: 13, color: p.textMuted, marginTop: 2 },
    search: {
      flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48, paddingHorizontal: space.lg,
      borderRadius: radius.md, borderWidth: 1, borderColor: p.border, backgroundColor: p.surface,
    },
    sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: p.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: space.xl, gap: space.lg },
    sheetTitle: { fontSize: 18, fontWeight: '800', color: p.text },
    pill: {
      minHeight: 40, paddingHorizontal: space.lg, borderRadius: radius.pill, alignItems: 'center',
      justifyContent: 'center', backgroundColor: p.primary,
    },
    pillText: { color: p.onPrimary, fontWeight: '700', fontSize: 14 },
    pillOff: { backgroundColor: p.surfaceAlt, borderWidth: 1, borderColor: p.border },
    pillOffText: { color: p.textMuted },
  }));

  const filtered = data.groups.filter((g) => g.name.toLowerCase().includes(query.trim().toLowerCase()));

  function act(g: Group) {
    if (g.joined) return router.push({ pathname: '/grupo/[id]', params: { id: g.id } });
    if (g.pending) return;
    if (g.type === 'password') {
      setPassword('');
      setPwError(null);
      return setPasswordFor(g);
    }
    const r = joinGroup(g.id);
    if (!r.ok) Alert.alert('Não foi possível entrar', r.error);
    else if (g.type === 'approval') Alert.alert('Pedido enviado', 'O dono ou um moderador vai analisar sua solicitação.');
    else router.push({ pathname: '/grupo/[id]', params: { id: g.id } });
  }

  function submitPassword() {
    if (!passwordFor) return;
    const r = joinGroup(passwordFor.id, password);
    if (!r.ok) return setPwError(r.error);
    const id = passwordFor.id;
    setPasswordFor(null);
    router.push({ pathname: '/grupo/[id]', params: { id } });
  }

  return (
    <Screen footer={<Button label="Criar grupo" onPress={() => router.push('/grupo/novo')} />}>
      <Title>Grupos</Title>
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Pesquisar grupos"
        accessibilityLabel="Pesquisar grupos"
        autoCapitalize="none"
      />
      {filtered.length === 0 ? (
        <EmptyState title="Nenhum grupo encontrado" />
      ) : (
        filtered.map((g) => (
          <Card key={g.id} onPress={g.joined ? () => act(g) : undefined}>
            <Row>
              <Avatar name={g.name} />
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{g.name}</Text>
                <Text style={s.meta}>
                  {g.members.length}/{groupLimit} membros · {TYPE_LABEL[g.type]}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => act(g)}
                style={[s.pill, (g.pending || g.joined) && s.pillOff]}
              >
                <Text style={[s.pillText, (g.pending || g.joined) && s.pillOffText]}>
                  {g.joined ? 'Abrir' : g.pending ? 'Pendente' : g.type === 'approval' ? 'Pedir' : 'Entrar'}
                </Text>
              </Pressable>
            </Row>
          </Card>
        ))
      )}
      <Muted>Grupos de demonstração: a lista real virá do Supabase.</Muted>

      <Modal visible={!!passwordFor} transparent animationType="slide" onRequestClose={() => setPasswordFor(null)}>
        <Pressable style={s.sheetBg} onPress={() => setPasswordFor(null)}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <Text style={s.sheetTitle}>Senha do grupo</Text>
            <Input
              label={passwordFor?.name}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={pwError}
              autoCapitalize="none"
            />
            <Button label="Entrar" onPress={submitPassword} />
            <Button label="Cancelar" variant="ghost" onPress={() => setPasswordFor(null)} />
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
