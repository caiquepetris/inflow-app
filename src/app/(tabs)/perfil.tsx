import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Avatar, Button, Card, Divider, LinkRow, Muted, Row, Screen, SectionLabel, Segmented, Title, ToggleRow,
} from '@/components/ui';
import { useStore } from '@/store';
import { formatGoal } from '@/lib/format';
import { authMode } from '@/services/auth';
import { space, useThemedStyles } from '@/theme';

export default function Perfil() {
  const router = useRouter();
  const { data, meta, isPremium, setTheme, updateSettings, signOut } = useStore();
  const s = useThemedStyles((p) => ({
    name: { fontSize: 20, fontWeight: '800', color: p.text },
    plan: { fontSize: 14, color: p.textMuted },
    cardTitle: { fontSize: 16, fontWeight: '700', color: p.text },
    edit: { color: p.primary, fontWeight: '700', fontSize: 14 },
  }));
  const user = data.user;

  function goalPicker() {
    const options = [30, 60, 90, 120, 180, 240];
    Alert.alert('Meta diária', undefined, [
      ...options.map((m) => ({ text: formatGoal(m), onPress: () => updateSettings({ dailyGoalMinutes: m }) })),
      { text: 'Cancelar', style: 'cancel' as const },
    ]);
  }

  return (
    <Screen>
      <Title>Conta</Title>
      <Card onPress={() => router.push('/conta/editar')}>
        <Row>
          <Avatar name={user?.username ?? '?'} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{user?.username}</Text>
            <Text style={s.plan}>{isPremium ? 'Plano Premium' : 'Plano Grátis'}</Text>
          </View>
          <Text style={s.edit}>Editar perfil</Text>
        </Row>
      </Card>

      {!isPremium ? (
        <Card>
          <Text style={s.cardTitle}>Conheça o Premium e estude sem limites.</Text>
          <View style={{ height: space.md }} />
          <Button label="Ver planos" onPress={() => router.push('/premium/planos')} />
        </Card>
      ) : (
        <Card onPress={() => router.push('/premium/assinatura')}>
          <Text style={s.cardTitle}>Assinatura</Text>
          <Muted>Gerencie seu plano Premium.</Muted>
        </Card>
      )}

      <SectionLabel>Configurações</SectionLabel>
      <View>
        <Text style={[s.cardTitle, { marginBottom: space.sm }]}>Aparência</Text>
        <Segmented
          value={meta.theme}
          onChange={setTheme}
          options={[
            { value: 'light', label: 'Claro' },
            { value: 'dark', label: 'Escuro' },
          ]}
        />
      </View>
      <View>
        <ToggleRow
          label="Lembretes de estudo"
          value={data.settings.remindersEnabled}
          onChange={(v) => updateSettings({ remindersEnabled: v })}
        />
        <Divider />
        <ToggleRow
          label="Sincronizar só no Wi-Fi"
          value={data.settings.wifiOnlySync}
          onChange={(v) => updateSettings({ wifiOnlySync: v })}
        />
        <Divider />
        <LinkRow label="Meta diária" value={formatGoal(data.settings.dailyGoalMinutes)} onPress={goalPicker} />
        <Divider />
        <LinkRow label="Idioma" value="Português" />
      </View>

      <View>
        <LinkRow
          label="Sair"
          onPress={() =>
            Alert.alert('Sair', 'Deseja sair da sua conta?', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Sair', onPress: () => signOut() },
            ])
          }
        />
        <Divider />
        <LinkRow label="Excluir conta" danger onPress={() => router.push('/conta/excluir')} />
      </View>
      <Muted>
        {authMode === 'local' ? 'Modo local: dados salvos só neste aparelho.' : 'Sincronizado com a sua conta InFlow.'}
      </Muted>
    </Screen>
  );
}
