import React, { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Header, Input, Muted, Screen, Title } from '@/components/ui';
import { auth } from '@/services/auth';
import { validateEmail } from '@/lib/validators';
import { useThemedStyles } from '@/theme';

export default function Recuperar() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const s = useThemedStyles((p) => ({
    ok: { color: p.success, fontWeight: '700', fontSize: 15 },
  }));

  async function submit() {
    const e = validateEmail(email);
    if (e) return setError(e);
    setError(null);
    setLoading(true);
    try {
      await auth.resetPassword(email.trim());
    } catch {
      // Não revelamos se o e-mail existe: a confirmação é a mesma.
    } finally {
      setLoading(false);
      setSent(true);
    }
  }

  return (
    <Screen>
      <Header title="" />
      <Title sub="Informe seu e-mail e enviaremos um link para criar uma nova senha.">Recuperar senha</Title>
      <Input
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={error}
      />
      <Button label="Enviar link" onPress={submit} loading={loading} />
      {sent ? (
        <Card>
          <Text style={s.ok} accessibilityRole="alert">Link enviado.</Text>
          <Muted>Verifique sua caixa de entrada. Ele expira em 15 minutos.</Muted>
        </Card>
      ) : null}
      <Button label="Voltar para entrar" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
