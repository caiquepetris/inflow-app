import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, space, useTheme, useThemedStyles } from '@/theme';
import { Icon } from './Icon';

/* ------------------------------------------------------------------ Screen */

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  /** Elemento fixo no rodapé (ex.: botão principal). */
  footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom')[];
}

export function Screen({ children, scroll = true, footer, contentStyle, edges }: ScreenProps) {
  const s = useThemedStyles((t) => ({
    root: { flex: 1, backgroundColor: t.bg },
    content: { padding: space.xl, gap: space.lg, flexGrow: 1 },
    fixed: { flex: 1, padding: space.xl, gap: space.lg },
    footer: { paddingHorizontal: space.xl, paddingVertical: space.lg, gap: space.sm },
  }));
  return (
    <SafeAreaView style={s.root} edges={edges ?? ['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={[s.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[s.fixed, contentStyle]}>{children}</View>
        )}
        {footer ? <View style={s.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ Header */

export function Header({ title, right }: { title: string; right?: React.ReactNode }) {
  const router = useRouter();
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 44 },
    back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -12 },
    title: { flex: 1, fontSize: 20, fontWeight: '700', color: p.text },
  }));
  return (
    <View style={s.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={s.back}
      >
        <Icon name="back" color={t.text} />
      </Pressable>
      <Text style={s.title} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

export function Title({ children, sub }: { children: string; sub?: string }) {
  const s = useThemedStyles((t) => ({
    title: { fontSize: 28, fontWeight: '800', color: t.text, letterSpacing: -0.5 },
    sub: { fontSize: 15, color: t.textMuted, marginTop: 6, lineHeight: 22 },
  }));
  return (
    <View>
      <Text style={s.title} accessibilityRole="header">
        {children}
      </Text>
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
    </View>
  );
}

export function Muted({ children, style }: { children: React.ReactNode; style?: object }) {
  const s = useThemedStyles((t) => ({ m: { fontSize: 13, color: t.textMuted, lineHeight: 19 } }));
  return <Text style={[s.m, style]}>{children}</Text>;
}

export function SectionLabel({ children }: { children: string }) {
  const s = useThemedStyles((t) => ({
    l: { fontSize: 13, fontWeight: '700', color: t.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  }));
  return <Text style={s.l}>{children}</Text>;
}

/* ------------------------------------------------------------------ Button */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'primary', loading, disabled, style }: ButtonProps) {
  const t = useTheme();
  const inactive = disabled || loading;
  const bg =
    variant === 'primary' ? t.primary : variant === 'danger' ? t.danger : 'transparent';
  const fg =
    variant === 'primary'
      ? t.onPrimary
      : variant === 'danger'
        ? '#FFFFFF'
        : variant === 'secondary'
          ? t.text
          : t.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        {
          minHeight: 52,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: space.lg,
          backgroundColor: bg,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: t.border,
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={{ color: fg, fontSize: 16, fontWeight: '700' }}>{label}</Text>
      )}
    </Pressable>
  );
}

/* ------------------------------------------------------------------- Input */

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  helper?: string;
  error?: string | null;
}

export function Input({ label, helper, error, multiline, ...rest }: InputProps) {
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    label: { fontSize: 14, fontWeight: '600', color: p.text, marginBottom: 6 },
    input: {
      minHeight: multiline ? 110 : 52,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: p.border,
      backgroundColor: p.surface,
      paddingHorizontal: space.lg,
      paddingVertical: multiline ? space.md : 0,
      fontSize: 16,
      color: p.text,
      textAlignVertical: multiline ? 'top' : 'center',
    },
    helper: { fontSize: 13, color: p.textMuted, marginTop: 6 },
    error: { fontSize: 13, color: p.danger, marginTop: 6 },
  }));
  return (
    <View>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={t.textMuted}
        multiline={multiline}
        accessibilityLabel={label}
        style={[s.input, error ? { borderColor: t.danger } : null]}
        {...rest}
      />
      {error ? (
        <Text style={s.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : helper ? (
        <Text style={s.helper}>{helper}</Text>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------------- Card */

export function Card({
  children,
  onPress,
  style,
  selected,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
}) {
  const t = useTheme();
  const base: ViewStyle = {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: selected ? t.primary : t.border,
    backgroundColor: selected ? t.tint : t.surface,
    padding: space.lg,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [base, pressed && { opacity: 0.85 }, style]}
    >
      {children}
    </Pressable>
  );
}

/* --------------------------------------------------------------- Row/Toggle */

export function Row({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.md }, style]}>{children}</View>;
}

export function ToggleRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 52,
      gap: space.md,
    },
    label: { fontSize: 16, color: p.text },
    hint: { fontSize: 13, color: p.textMuted, marginTop: 2 },
  }));
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Text style={s.label}>{label}</Text>
        {hint ? <Text style={s.hint}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ false: t.border, true: t.primary }}
        thumbColor={Platform.OS === 'android' ? (value ? t.onPrimary : '#FFFFFF') : undefined}
      />
    </View>
  );
}

export function LinkRow({
  label,
  value,
  onPress,
  danger,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: space.md,
      }}
    >
      <Text style={{ fontSize: 16, color: danger ? t.danger : t.text }}>{label}</Text>
      <Row style={{ gap: 6 }}>
        {value ? <Text style={{ fontSize: 15, color: t.textMuted }}>{value}</Text> : null}
        {onPress && !danger ? <Icon name="chevron" size={18} color={t.textMuted} /> : null}
      </Row>
    </Pressable>
  );
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: 1, backgroundColor: t.border }} />;
}

/* ---------------------------------------------------------------- Segmented */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: t.surface,
        borderRadius: radius.md,
        padding: 4,
        borderWidth: 1,
        borderColor: t.border,
      }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              minHeight: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radius.sm,
              backgroundColor: active ? t.primary : 'transparent',
            }}
          >
            <Text style={{ fontWeight: '600', color: active ? t.onPrimary : t.text }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ----------------------------------------------------------- Chip / Progress */

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={{
        minHeight: 44,
        paddingHorizontal: space.lg,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: active ? t.primary : t.border,
        backgroundColor: active ? t.tint : 'transparent',
      }}
    >
      <Text style={{ color: active ? t.primary : t.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: t.border, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height: 8, backgroundColor: color ?? t.primary }} />
    </View>
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const t = useTheme();
  return (
    <View
      accessibilityLabel={`Avatar de ${name}`}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: t.tint,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: t.primary, fontWeight: '800', fontSize: size * 0.42 }}>
        {(name.trim()[0] ?? '?').toUpperCase()}
      </Text>
    </View>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: space.xxl, gap: 6 }}>
      <Text style={{ fontSize: 16, fontWeight: '700', color: t.text }}>{title}</Text>
      {text ? <Text style={{ fontSize: 14, color: t.textMuted, textAlign: 'center' }}>{text}</Text> : null}
    </View>
  );
}
