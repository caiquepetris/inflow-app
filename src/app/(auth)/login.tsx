import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Divider, Input, Muted, Screen, Title } from '@/components/ui';
import { useStore } from '@/store';
import { auth } from '@/services/auth';
import { LOCK_MINUTES, MAX_LOGIN_ATTEMPTS, validateEmail } from '@/lib/validators';
import { space, useThemedStyles } from '@/theme';

export default function Login() {
  const router = useRouter();
  const { signedIn, registerFailedLogin, resetLoginAttempts, loginLockRemainingMs, meta } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockMs, setLockMs] = useState(loginLockRemainingMs());
  const s = useThemedStyles((p) => ({
    orRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    or: { color: p.textMuted, fontSize: 14 },
    link: { color: p.primary, fontWeight: '600', fontSize: 15, paddingVertical: 8, alignSelf: 'flex-start' },
    linkCenter: { color: p.primary, fontWeight: '700', textAlign: 'center', paddingVertical: 12, fontSize: 15 },
    err: { color: p.danger, fontSize: 14 },
  }));

  // Contagem regressiva do bloqueio de 15 minutos.
  useEffect(() => {
    setLockMs(loginLockRemainingMs());
    const id = setInterval(() => setLockMs(loginLockRemainingMs()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.attempts.lockedUntil]);

  const locked = lockMs > 0;

  async function submit() {
    const emailError = validateEmail(email);
    if (emailError) return setError(emailError);
    if (!password) return setError('Informe sua senha.');
    setLoading(true);
    setError(null);
    try {
      const user = await auth.signIn(email.trim(), password);
      resetLoginAttempts();
      const { reactivated } = await signedIn(user);
      if (reactivated) {
        Alert.alert('Conta reativada', 'Você voltou dentro do prazo de 30 dias e sua conta foi reativada.');
      }
    } catch (e) {
      registerFailedLogin();
      setError(e instanceof Error ? e.message : 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  }

  const mins = Math.ceil(lockMs / 60000);

  return (
    <Screen>
      <View style={{ height: space.xl }} />
      <Title sub="Que bom te ver de volta.">Entrar</Title>
      <Input
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Input label="Senha" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
      {locked ? (
        <Text style={s.err} accessibilityRole="alert">
          Conta bloqueada por excesso de tentativas. Tente novamente em {mins} min.
        </Text>
      ) : error ? (
        <Text style={s.err} accessibilityRole="alert">
          {error}
        </Text>
      ) : (
        <Muted>
          Após {MAX_LOGIN_ATTEMPTS} tentativas erradas, a conta fica bloqueada por {LOCK_MINUTES} minutos.
        </Muted>
      )}
      <Pressable accessibilityRole="link" onPress={() => router.push('/(auth)/recuperar')}>
        <Text style={s.link}>Esqueci minha senha</Text>
      </Pressable>
      <Button label="Entrar" onPress={submit} loading={loading} disabled={locked} />
      <View style={s.orRow}>
        <View style={{ flex: 1 }}><Divider /></View>
        <Text style={s.or}>ou</Text>
        <View style={{ flex: 1 }}><Divider /></View>
      </View>
      <Button
        label="Continuar com Google"
        variant="secondary"
        onPress={() => Alert.alert('Em breve', 'O login com Google será habilitado junto com a configuração do Supabase.')}
      />
      <Pressable accessibilityRole="link" onPress={() => router.replace('/(auth)/signup')}>
        <Text style={s.linkCenter}>Não tem uma conta? Crie uma</Text>
      </Pressable>
    </Screen>
  );
}
