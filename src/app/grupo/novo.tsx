import React, { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Header, Input, Muted, Screen, SectionLabel, Segmented } from '@/components/ui';
import { useStore } from '@/store';
import type { Ephemeral, GroupType } from '@/types';
import { FREE_GROUP_LIMIT } from '@/lib/validators';
import { useThemedStyles } from '@/theme';

const TYPES: { value: GroupType; title: string; hint: string }[] = [
  { value: 'public', title: 'Público', hint: 'Qualquer pessoa entra' },
  { value: 'password', title: 'Privado com senha', hint: 'Entra quem tem a senha' },
  { value: 'approval', title: 'Privado com aprovação', hint: 'Dono ou moderador aprova' },
];

export default function NovoGrupo() {
  const router = useRouter();
  const { createGroup, isPremium } = useStore();
  const [name, setName] = useState('');
  const [type, setType] = useState<GroupType>('public');
  const [ephemeral, setEphemeral] = useState<Ephemeral>('off');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const s = useThemedStyles((p) => ({
    title: { fontSize: 16, fontWeight: '700', color: p.text },
  }));

  function save() {
    const r = createGroup({ name, type, ephemeral, password });
    if (!r.ok) return setError(r.error);
    router.replace({ pathname: '/grupo/[id]', params: { id: r.id! } });
  }

  return (
    <Screen footer={<Button label="Criar grupo" onPress={save} />}>
      <Header title="Criar grupo" />
      <Input
        label="Nome do grupo"
        value={name}
        onChangeText={(v) => { setName(v); setError(null); }}
        maxLength={40}
        error={type === 'password' ? undefined : error}
      />
      <SectionLabel>Tipo</SectionLabel>
      {TYPES.map((o) => (
        <Card key={o.value} selected={type === o.value} onPress={() => setType(o.value)}>
          <Text style={s.title}>{o.title}</Text>
          <Muted>{o.hint}</Muted>
        </Card>
      ))}
      {type === 'password' ? (
        <Input
          label="Senha do grupo"
          value={password}
          onChangeText={(v) => { setPassword(v); setError(null); }}
          secureTextEntry
          autoCapitalize="none"
          error={error}
        />
      ) : null}
      <SectionLabel>Mensagens efêmeras</SectionLabel>
      <Segmented
        value={ephemeral}
        onChange={setEphemeral}
        options={[
          { value: 'off', label: 'Desativadas' },
          { value: '24h', label: '24 horas' },
          { value: '7d', label: '7 dias' },
        ]}
      />
      {!isPremium ? (
        <Muted>Limite de {FREE_GROUP_LIMIT} membros. Ampliar exige plano premium.</Muted>
      ) : null}
    </Screen>
  );
}
