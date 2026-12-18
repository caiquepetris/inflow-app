import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Chip, EmptyState, Header, Input, Screen, SectionLabel, Segmented } from '@/components/ui';
import { useStore } from '@/store';
import { space } from '@/theme';

export default function NovaTarefa() {
  const router = useRouter();
  const { disciplineId } = useLocalSearchParams<{ disciplineId?: string }>();
  const { data, addTask } = useStore();
  const [selected, setSelected] = useState<string | undefined>(disciplineId ?? data.disciplines[0]?.id);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'todo' | 'done'>('todo');
  const [error, setError] = useState<string | null>(null);

  if (data.disciplines.length === 0) {
    return (
      <Screen>
        <Header title="Nova tarefa" />
        <EmptyState title="Crie uma disciplina primeiro" text="As tarefas ficam dentro das disciplinas." />
        <Button label="Nova disciplina" onPress={() => router.replace('/disciplina/form')} />
      </Screen>
    );
  }

  function save() {
    if (!selected) return setError('Escolha uma disciplina.');
    if (!title.trim()) return setError('Informe o título da tarefa.');
    addTask(selected, {
      title: title.trim(),
      description: description.trim() || undefined,
      done: status === 'done',
    });
    router.back();
  }

  return (
    <Screen footer={<Button label="Adicionar tarefa" onPress={save} />}>
      <Header title="Nova tarefa" />
      <SectionLabel>Disciplina</SectionLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {data.disciplines.map((d) => (
          <Chip key={d.id} label={d.name} active={d.id === selected} onPress={() => setSelected(d.id)} />
        ))}
      </View>
      <Input label="Título" value={title} onChangeText={(v) => { setTitle(v); setError(null); }} error={error} maxLength={80} />
      <Input label="Descrição (opcional)" value={description} onChangeText={setDescription} multiline maxLength={300} />
      <SectionLabel>Status</SectionLabel>
      <Segmented
        value={status}
        onChange={setStatus}
        options={[
          { value: 'todo', label: 'Não feito' },
          { value: 'done', label: 'Feito' },
        ]}
      />
    </Screen>
  );
}
