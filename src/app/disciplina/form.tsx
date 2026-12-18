import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Header, Input, SectionLabel, Screen } from '@/components/ui';
import { DISCIPLINE_ICONS, Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { DISCIPLINE_COLORS, radius, space, useTheme } from '@/theme';

export default function DisciplineForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, saveDiscipline, deleteDiscipline } = useStore();
  const editing = id ? data.disciplines.find((d) => d.id === id) : undefined;
  const t = useTheme();
  const [name, setName] = useState(editing?.name ?? '');
  const [color, setColor] = useState(editing?.color ?? DISCIPLINE_COLORS[0]);
  const [icon, setIcon] = useState(editing?.icon ?? DISCIPLINE_ICONS[0]);
  const [error, setError] = useState<string | null>(null);

  function save() {
    const r = saveDiscipline({ id: editing?.id, name, color, icon });
    if (!r.ok) {
      setError(r.error);
      if (/Grátis/.test(r.error)) {
        Alert.alert('Limite do plano', r.error, [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Ver planos', onPress: () => router.push('/premium/planos') },
        ]);
      }
      return;
    }
    router.back();
  }

  function remove() {
    if (!editing) return;
    Alert.alert('Excluir disciplina', `Excluir "${editing.name}" e suas tarefas? Esta ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          deleteDiscipline(editing.id);
          router.dismissAll();
        },
      },
    ]);
  }

  return (
    <Screen
      footer={
        <>
          <Button label="Salvar disciplina" onPress={save} />
          {editing ? <Button label="Excluir disciplina" variant="ghost" onPress={remove} /> : null}
        </>
      }
    >
      <Header title={editing ? 'Editar disciplina' : 'Nova disciplina'} />
      <Input
        label="Nome da disciplina"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError(null);
        }}
        helper="O nome precisa ser único entre as suas disciplinas."
        error={error}
        maxLength={40}
      />
      <SectionLabel>Cor</SectionLabel>
      <View style={{ flexDirection: 'row', gap: space.md, flexWrap: 'wrap' }}>
        {DISCIPLINE_COLORS.map((c) => (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={`Cor ${c}`}
            accessibilityState={{ selected: c === color }}
            onPress={() => setColor(c)}
            style={{
              width: 48, height: 48, borderRadius: radius.pill, backgroundColor: c,
              alignItems: 'center', justifyContent: 'center',
              borderWidth: c === color ? 3 : 0, borderColor: t.text,
            }}
          >
            {c === color ? <Icon name="check" size={20} color="#FFFFFF" strokeWidth={3} /> : null}
          </Pressable>
        ))}
      </View>
      <SectionLabel>Ícone (opcional)</SectionLabel>
      <View style={{ flexDirection: 'row', gap: space.md, flexWrap: 'wrap' }}>
        {DISCIPLINE_ICONS.map((i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`Ícone ${i}`}
            accessibilityState={{ selected: i === icon }}
            onPress={() => setIcon(i)}
            style={{
              width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
              backgroundColor: i === icon ? t.tint : t.surface, borderWidth: 1,
              borderColor: i === icon ? t.primary : t.border,
            }}
          >
            <Icon name={i} size={22} color={i === icon ? t.primary : t.text} />
          </Pressable>
        ))}
      </View>
      <Text style={{ height: 1 }} />
    </Screen>
  );
}
