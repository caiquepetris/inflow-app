import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/store';
import { FocusProvider } from '@/store/focus';
import { useTheme } from '@/theme';

function Navigator() {
  const { data } = useStore();
  const t = useTheme();
  const signedIn = !!data.user;

  return (
    <>
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="index" />

        {/* Antes do login: onboarding e autenticação. */}
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Depois do login: app completo. */}
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="disciplina/form" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="disciplina/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="tarefa/nova" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="cards-ia" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="grupo/novo" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="grupo/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="grupo/detalhes" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="foco/apps" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="foco/bloqueado" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="foco/resumo" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="conta/editar" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="conta/excluir" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="premium/planos" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="premium/limite" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="premium/assinatura" options={{ animation: 'slide_from_right' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <FocusProvider>
          <Navigator />
        </FocusProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
