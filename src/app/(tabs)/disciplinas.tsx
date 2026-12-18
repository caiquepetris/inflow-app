import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, EmptyState, Muted, Row, Screen, Title } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { radius, space, useTheme, useThemedStyles } from '@/theme';

export default function Disciplinas() {
  const router = useRouter();
  const { data, toggleTask } = useStore();
  const t = useTheme();
  const s = useThemedStyles((p) => ({
    dot: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    name: { fontSize: 17, fontWeight: '700', color: p.text },
    count: { fontSize: 14, color: p.textMuted },
    task: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 44 },
    box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    taskText: { flex: 1, fontSize: 15, color: p.text },
  }));

  return (
    <Screen footer={<Button label="+ Nova disciplina" onPress={() => router.push('/disciplina/form')} />}>
      <Title sub="Toque em uma disciplina para ver as tarefas.">Disciplinas</Title>
      {data.disciplines.length === 0 ? (
        <EmptyState title="Nenhuma disciplina ainda" text="Crie a primeira para começar a registrar seu estudo." />
      ) : (
        data.disciplines.map((d) => {
          const done = d.tasks.filter((x) => x.done).length;
          return (
            <Card key={d.id} onPress={() => router.push({ pathname: '/disciplina/[id]', params: { id: d.id } })}>
              <Row>
                <View style={[s.dot, { backgroundColor: d.color }]}>
                  <Icon name={d.icon} size={22} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{d.name}</Text>
                  <Text style={s.count}>
                    {done} de {d.tasks.length}
                  </Text>
                </View>
                <Icon name="chevron" size={20} color={t.textMuted} />
              </Row>
              {d.tasks.slice(0, 3).map((task) => (
                <Pressable
                  key={task.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: task.done }}
                  onPress={() => toggleTask(d.id, task.id)}
                  style={s.task}
                >
                  <View
                    style={[
                      s.box,
                      { borderColor: task.done ? t.primary : t.border, backgroundColor: task.done ? t.primary : 'transparent' },
                    ]}
                  >
                    {task.done ? <Icon name="check" size={14} color={t.onPrimary} strokeWidth={3} /> : null}
                  </View>
                  <Text
                    style={[s.taskText, task.done && { textDecorationLine: 'line-through', color: t.textMuted }]}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                </Pressable>
              ))}
            </Card>
          );
        })
      )}
      <Pressable accessibilityRole="button" onPress={() => router.push('/cards-ia')} style={{ paddingVertical: space.sm }}>
        <Muted style={{ color: t.primary, fontWeight: '600', fontSize: 15 }}>Gerar cards com IA</Muted>
      </Pressable>
    </Screen>
  );
}
