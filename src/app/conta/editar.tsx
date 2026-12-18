import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Card, Divider, Header, Input, Muted, Row, Screen, ToggleRow } from '@/components/ui';
import { useStore } from '@/store';
import { formatDuration } from '@/lib/format';
import { streak, totalSeconds } from '@/lib/stats';
import { USERNAME_MAX, validateUsername } from '@/lib/validators';
import { space, useThemedStyles } from '@/theme';

export default function EditarPerfil() {
  const router = useRouter();
  const { data, updateUsername, updateSettings, signOut } = useStore();
  const [username, setUsername] = useState(data.user?.username ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const s = useThemedStyles((p) => ({
    k: { fontSize: 13, color: p.textMuted },
    v: { fontSize: 22, fontWeight: '800', color: p.text, marginTop: 2 },
  }));

  async function save() {
    const e = validateUsername(username);
    if (e) return setError(e);
    setSaving(true);
    const r = await updateUsername(username.trim());
    setSaving(false);
    if (!r.ok) return setError(r.error);
    router.back();
  }

  return (
    <Screen footer={<Button label="Salvar" onPress={save} loading={saving} />}>
      <Header title="Perfil" />
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Avatar name={username || data.user?.username || '?'} size={88} />
        <Muted>Alterar foto (JPG ou PNG, até 5 MB) em breve.</Muted>
      </View>
      <Input
        label={`Nome de usuário (até ${USERNAME_MAX} caracteres)`}
        value={username}
        onChangeText={(v) => { setUsername(v); setError(null); }}
        maxLength={USERNAME_MAX}
        autoCapitalize="none"
        error={error}
      />
      <Row style={{ gap: space.md }}>
        <Card style={{ flex: 1 }}>
          <Text style={s.k}>Tempo total</Text>
          <Text style={s.v}>{formatDuration(totalSeconds(data.sessions))}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={s.k}>Sequência</Text>
          <Text style={s.v}>
            {streak(data.sessions)} dias
          </Text>
        </Card>
      </Row>
      <View>
        <ToggleRow
          label="Sincronizar só no Wi-Fi"
          value={data.settings.wifiOnlySync}
          onChange={(v) => updateSettings({ wifiOnlySync: v })}
        />
        <Divider />
        <ToggleRow
          label="Sessão visível nos grupos"
          value={data.settings.sessionVisibleInGroups}
          onChange={(v) => updateSettings({ sessionVisibleInGroups: v })}
        />
      </View>
      <Button
        label="Sair"
        variant="secondary"
        onPress={() =>
          Alert.alert('Sair', 'Deseja sair da sua conta?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Sair', onPress: () => signOut() },
          ])
        }
      />
      <Button label="Excluir conta" variant="ghost" onPress={() => router.push('/conta/excluir')} />
      <Muted>Sua conta fica pendente por 30 dias. Entre novamente nesse período para reativá-la.</Muted>
    </Screen>
  );
}
