import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Header, Input, Screen } from '@/components/ui';
import { useStore } from '@/store';
import { useRouter } from 'expo-router';
import { space, useThemedStyles } from '@/theme';

const POINTS = [
  { b: '30 dias para desistir.', t: ' Sua conta fica pendente e você pode reativá-la apenas entrando de novo.' },
  { b: 'Depois disso, tudo é removido.', t: ' Dados pessoais e de estudo são apagados da nuvem e do dispositivo.' },
  { b: 'Você será avisado.', t: ' Enviaremos a confirmação por e-mail.' },
];

export default function ExcluirConta() {
  const router = useRouter();
  const { requestAccountDeletion } = useStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const s = useThemedStyles((p) => ({
    text: { fontSize: 15, color: p.textMuted, lineHeight: 22 },
    bold: { fontWeight: '700', color: p.text },
  }));

  async function confirm() {
    if (!password) return setError('Confirme sua senha.');
    setLoading(true);
    const r = await requestAccountDeletion(password);
    setLoading(false);
    if (!r.ok) setError(r.error);
    // Em caso de sucesso a sessão é encerrada e o roteador volta ao login.
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Excluir minha conta" variant="danger" onPress={confirm} loading={loading} />
          <Button label="Cancelar" variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <Header title="Excluir conta" />
      <View style={{ gap: space.lg }}>
        {POINTS.map((p) => (
          <Text key={p.b} style={s.text}>
            <Text style={s.bold}>{p.b}</Text>
            {p.t}
          </Text>
        ))}
      </View>
      <Input
        label="Confirme sua senha"
        value={password}
        onChangeText={(v) => { setPassword(v); setError(null); }}
        secureTextEntry
        error={error}
      />
    </Screen>
  );
}
