import React, { createContext, useContext, useMemo } from 'react';
import { ImageStyle, StyleSheet, TextStyle, ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface Palette {
  mode: ThemeMode;
  bg: string;
  surface: string; // cartões e campos
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  tint: string; // fundo de itens selecionados
  danger: string;
  success: string;
  warning: string;
}

export const lightPalette: Palette = {
  mode: 'light',
  bg: '#FFFFFF',
  surface: '#F3F4F6',
  surfaceAlt: '#FFFFFF',
  border: '#E5E7EB',
  text: '#14161A',
  textMuted: '#6B7280',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  tint: '#EEF3FF',
  danger: '#B91C1C',
  success: '#0F766E',
  warning: '#B45309',
};

export const darkPalette: Palette = {
  mode: 'dark',
  bg: '#0E1116',
  surface: '#171B22',
  surfaceAlt: '#1F2530',
  border: '#2A303A',
  text: '#F3F4F6',
  textMuted: '#9CA3AF',
  primary: '#6B9BFF',
  onPrimary: '#0E1116',
  tint: '#1B2640',
  danger: '#F87171',
  success: '#2DD4BF',
  warning: '#F59E0B',
};

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

const ThemeContext = createContext<Palette>(lightPalette);

export function ThemeProvider({ mode, children }: { mode: ThemeMode; children: React.ReactNode }) {
  const palette = mode === 'dark' ? darkPalette : lightPalette;
  return <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

type StyleMap = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** Cria um StyleSheet que acompanha o tema atual. */
export function useThemedStyles<T extends StyleMap>(factory: (t: Palette) => T): T {
  const t = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => StyleSheet.create(factory(t)) as T, [t]);
}

/** Cores de disciplina (iguais nos dois temas). */
export const DISCIPLINE_COLORS = [
  '#2563EB', '#0F766E', '#B45309', '#7C3AED', '#BE185D', '#475569',
];
