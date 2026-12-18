import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Divider, Header, Input, Muted, Screen, Title } from '@/components/ui';
import { useStore } from '@/store';
import { auth, AuthError } from '@/services/auth';
import { USERNAME_MAX, validateEmail, validatePassword, validateUsername } from '@/lib/validators';
import { space, useThemedStyles } from '@/theme';

export default function SignUp() {
  const router = useRouter();
  const { signedIn } = useStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ username?: string; email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const s = useThemedStyles((p) => ({
    orRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    or: { color: p.textMuted, fontSize: 14 },
    link: { color: p.primary, fontWeight: '700', textAlign: 'center', paddingVertical: 12, fontSize: 15 },
    err: { color: p.danger, fontSize: 14 },
  }));

  async function submit() {
    const next = {
      username: validateUsername(username) ?? undefined,
      email: validateEmail(email) ?? undefined,
      password: validatePassword(password) ?? undefined,
    };
    setErrors(next);
    if (next.username || next.email || next.password) return;
    setLoading(true);
    try {
      const user = await auth.signUp(username.trim(), email.trim(), password);
      await signedIn(user);
    } catch (e) {
      if (e instanceof AuthError && e.code === 'confirm_email') {
        Alert.alert('Confirme seu e-mail', e.message, [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]);
      } else {
        setErrors({ form: e instanceof Error ? e.message : 'Não foi possível criar a conta.' });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Header title="" />
      <Title>Crie sua conta</Title>
      <Input
        label={`Nome de usuário (até ${USERNAME_MAX} caracteres)`}
        value={username}
        onChangeText={setUsername}
        maxLength={USERNAME_MAX}
        autoCapitalize="none"
        autoComplete="username"
        error={errors.username}
      />
      <Input
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        error={errors.email}
      />
      <Input
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        helper="Use letras e números."
        error={errors.password}
      />
      {errors.form ? (
        <Text style={s.err} accessibilityRole="alert">
          {errors.form}
        </Text>
      ) : null}
      <Button label="Criar conta" onPress={submit} loading={loading} />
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
      <Muted style={{ textAlign: 'center' }}>
        Ao continuar, você aceita os Termos e a Política de Privacidade (LGPD).
      </Muted>
      <Pressable accessibilityRole="link" onPress={() => router.replace('/(auth)/login')}>
        <Text style={s.link}>Já tenho conta · Entrar</Text>
      </Pressable>
    </Screen>
  );
}
