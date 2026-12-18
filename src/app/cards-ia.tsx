import React, { useState } from 'react';
import { Share, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Header, Input, Muted, Screen, SectionLabel } from '@/components/ui';
import { useStore } from '@/store';
import { Flashcard, generateCards, toAnkiTsv } from '@/services/cards';
import { FREE_AI_CARDS_PER_DAY } from '@/lib/validators';
import { space, useThemedStyles } from '@/theme';

export default function CardsIA() {
  const router = useRouter();
  const { aiCardsLeft, consumeAiCards, isPremium } = useStore();
  const [notes, setNotes] = useState('');
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const s = useThemedStyles((p) => ({
    k: { fontSize: 12, fontWeight: '700', color: p.textMuted, textTransform: 'uppercase' },
    v: { fontSize: 15, color: p.text, marginBottom: space.sm },
  }));

  async function generate() {
    if (!notes.trim()) return setError('Cole suas anotações primeiro.');
    if (aiCardsLeft <= 0) return router.push('/premium/limite');
    setLoading(true);
    setError(null);
    try {
      const wanted = Number.isFinite(aiCardsLeft) ? aiCardsLeft : 20;
      const result = await generateCards(notes, Math.min(wanted, 20));
      if (result.length === 0) {
        setError('Não encontrei conteúdo suficiente. Tente anotações mais completas.');
        return;
      }
      const granted = consumeAiCards(result.length);
      setCards(result.slice(0, granted));
      if (granted < result.length) router.push('/premium/limite');
    } catch {
      setError('Não foi possível gerar os cards agora.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Header title="Cards com IA" />
      <Muted>Cole suas anotações e a IA organiza em cards no formato Anki.</Muted>
      <Input label="Anotações" value={notes} onChangeText={setNotes} multiline error={error} />
      {!isPremium ? (
        <Muted>
          Hoje: {FREE_AI_CARDS_PER_DAY - aiCardsLeft} de {FREE_AI_CARDS_PER_DAY} cards usados no plano Grátis.
        </Muted>
      ) : null}
      <Button label="Gerar cards" onPress={generate} loading={loading} />
      {cards.length > 0 ? (
        <>
          <SectionLabel>Cards sugeridos</SectionLabel>
          {cards.map((c, i) => (
            <Card key={i}>
              <Text style={s.k}>Frente</Text>
              <Text style={s.v}>{c.front}</Text>
              <Text style={s.k}>Verso</Text>
              <Text style={[s.v, { marginBottom: 0 }]}>{c.back}</Text>
            </Card>
          ))}
          <Button
            label="Exportar para o Anki"
            variant="secondary"
            onPress={() => Share.share({ message: toAnkiTsv(cards), title: 'Cards InFlow' })}
          />
        </>
      ) : null}
    </Screen>
  );
}
