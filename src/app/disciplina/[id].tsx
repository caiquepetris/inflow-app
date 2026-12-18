import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, EmptyState, Header, Muted, ProgressBar, Row, Screen } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { formatDuration } from '@/lib/format';
import { space, useTheme, useThemedStyles } from '@/theme';

export default function DisciplineDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, toggleTask, deleteTask } = useStore();
  const d = data.disciplines.find((x) => x.id === id);
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    task: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56 },
    box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 16, color: p.text },
    desc: { fontSize: 13, color: p.textMuted, marginTop: 2 },
    edit: { color: p.primary, fontWeight: '700', fontSize: 15 },
  }));

  if (!d) {
    return (
      <Screen>
        <Header title="Disciplina" />
        <EmptyState title="Disciplina não encontrada" />
      </Screen>
    );
  }

  const done = d.tasks.filter((x) => x.done).length;
  const studied = data.sessions.filter((x) => x.disciplineId === d.id).reduce((a, x) => a + x.seconds, 0);

  return (
    <Screen
      footer={
        <Button
          label="Adicionar tarefa"
          onPress={() => router.push({ pathname: '/tarefa/nova', params: { disciplineId: d.id } })}
        />
      }
    >
      <Header
        title={d.name}
        right={
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/disciplina/form', params: { id: d.id } })}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={s.edit}>Editar</Text>
          </Pressable>
        }
      />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ color: t.text, fontWeight: '700' }}>
            {done} de {d.tasks.length} tarefas
          </Text>
          <Muted>{formatDuration(studied)} estudados</Muted>
        </Row>
        <View style={{ height: space.sm }} />
        <ProgressBar value={d.tasks.length ? done / d.tasks.length : 0} color={d.color} />
      </Card>
      {d.tasks.length === 0 ? (
        <EmptyState title="Sem tarefas" text="Adicione tarefas para acompanhar o que falta estudar." />
      ) : (
        d.tasks.map((task) => (
          <Pressable
            key={task.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.done }}
            onPress={() => toggleTask(d.id, task.id)}
            onLongPress={() =>
              Alert.alert('Excluir tarefa', `Excluir "${task.title}"?`, [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive', onPress: () => deleteTask(d.id, task.id) },
              ])
            }
            style={s.task}
          >
            <View
              style={[
                s.box,
                { borderColor: task.done ? d.color : t.border, backgroundColor: task.done ? d.color : 'transparent' },
              ]}
            >
              {task.done ? <Icon name="check" size={15} color="#FFFFFF" strokeWidth={3} /> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.title, task.done && { textDecorationLine: 'line-through', color: t.textMuted }]}>
                {task.title}
              </Text>
              {task.description ? <Text style={s.desc}>{task.description}</Text> : null}
            </View>
          </Pressable>
        ))
      )}
      {d.tasks.length > 0 ? <Muted>Segure uma tarefa para excluí-la.</Muted> : null}
    </Screen>
  );
}
