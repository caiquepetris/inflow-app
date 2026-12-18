import React, { useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, EmptyState } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { useStore } from '@/store';
import { formatClock } from '@/lib/format';
import type { Message } from '@/types';
import { radius, space, useTheme, useThemedStyles } from '@/theme';

const TTL = { off: null, '24h': 24 * 3600_000, '7d': 7 * 24 * 3600_000 } as const;

export default function GrupoChat() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, groupLimit, sendMessage } = useStore();
  const t = useTheme();
  const [text, setText] = useState('');
  const listRef = useRef<FlatList<Message>>(null);
  const group = data.groups.find((g) => g.id === id);
  const s = useThemedStyles((p) => ({
    root: { flex: 1, backgroundColor: p.bg },
    top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: p.border },
    back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 17, fontWeight: '800', color: p.text },
    sub: { fontSize: 13, color: p.textMuted },
    nowTitle: { fontSize: 12, fontWeight: '700', color: p.textMuted, textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: space.lg, paddingTop: space.md },
    nowRow: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm },
    nowChip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: radius.pill, backgroundColor: p.tint, paddingVertical: 6, paddingHorizontal: 12 },
    nowTime: { fontSize: 13, fontWeight: '700', color: p.primary, fontVariant: ['tabular-nums'] },
    bubbleMine: { alignSelf: 'flex-end', backgroundColor: p.primary, borderRadius: radius.lg, padding: space.md, maxWidth: '82%' },
    bubble: { alignSelf: 'flex-start', backgroundColor: p.surface, borderRadius: radius.lg, padding: space.md, maxWidth: '82%' },
    author: { fontSize: 12, fontWeight: '700', color: p.primary, marginBottom: 2 },
    msg: { fontSize: 15, color: p.text },
    system: { alignSelf: 'center', fontSize: 13, color: p.textMuted, paddingVertical: 6 },
    composer: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderTopWidth: 1, borderTopColor: p.border },
    input: { flex: 1, minHeight: 48, borderRadius: radius.pill, paddingHorizontal: space.lg, backgroundColor: p.surface, color: p.text, fontSize: 16 },
    send: { width: 48, height: 48, borderRadius: 24, backgroundColor: p.primary, alignItems: 'center', justifyContent: 'center' },
  }));

  const messages = useMemo(() => {
    if (!group) return [];
    const ttl = TTL[group.ephemeral];
    const now = Date.now();
    return ttl ? group.messages.filter((m) => now - m.at < ttl) : group.messages;
  }, [group]);

  if (!group) {
    return (
      <SafeAreaView style={s.root}>
        <EmptyState title="Grupo não encontrado" />
      </SafeAreaView>
    );
  }

  const studying = group.members.filter((m) => m.studyingSeconds != null);

  function send() {
    if (!text.trim()) return;
    sendMessage(group!.id, text);
    setText('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  }

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <View style={s.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" style={s.back} onPress={() => router.back()}>
          <Icon name="back" color={t.text} />
        </Pressable>
        <Pressable
          style={{ flex: 1 }}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/grupo/detalhes', params: { id: group.id } })}
        >
          <Text style={s.title} numberOfLines={1}>{group.name}</Text>
          <Text style={s.sub}>
            {group.members.length}/{groupLimit} membros ·{' '}
            {group.type === 'public' ? 'Público' : group.type === 'password' ? 'Privado, com senha' : 'Privado, com aprovação'}
          </Text>
        </Pressable>
      </View>

      {studying.length > 0 ? (
        <View>
          <Text style={s.nowTitle}>Estudando agora</Text>
          <FlatList
            horizontal
            data={studying}
            keyExtractor={(m) => m.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.nowRow}
            renderItem={({ item }) => (
              <View style={s.nowChip}>
                <Avatar name={item.name} size={26} />
                <Text style={s.nowTime}>{formatClock(item.studyingSeconds ?? 0, true)}</Text>
              </View>
            )}
          />
        </View>
      ) : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: space.lg, gap: space.sm, flexGrow: 1 }}
          ListEmptyComponent={<EmptyState title="Nenhuma mensagem" text="Seja o primeiro a escrever." />}
          renderItem={({ item }) =>
            item.system ? (
              <Text style={s.system}>{item.text}</Text>
            ) : (
              <View style={item.mine ? s.bubbleMine : s.bubble}>
                {!item.mine ? <Text style={s.author}>{item.author}</Text> : null}
                <Text style={[s.msg, item.mine && { color: t.onPrimary }]}>{item.text}</Text>
              </View>
            )
          }
        />
        {group.joined ? (
          <View style={s.composer}>
            <TextInput
              style={s.input}
              value={text}
              onChangeText={setText}
              placeholder="Mensagem"
              placeholderTextColor={t.textMuted}
              accessibilityLabel="Mensagem"
              onSubmitEditing={send}
              returnKeyType="send"
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Enviar" style={s.send} onPress={send}>
              <Icon name="send" size={20} color={t.onPrimary} />
            </Pressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
