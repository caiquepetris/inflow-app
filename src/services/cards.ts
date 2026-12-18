import { supabase } from './supabase';

export interface Flashcard {
  front: string;
  back: string;
}

/**
 * Gera cards no formato Anki a partir das anotações.
 *
 * Com Supabase configurado chama a Edge Function `generate-cards` (onde a IA
 * roda no servidor, sem expor chave no app). Sem backend usa uma heurística local
 * simples, suficiente para testar o fluxo de limite do plano.
 */
export async function generateCards(notes: string, max: number): Promise<Flashcard[]> {
  if (supabase) {
    const { data, error } = await supabase.functions.invoke<{ cards: Flashcard[] }>('generate-cards', {
      body: { notes, max },
    });
    if (!error && data?.cards) return data.cards.slice(0, max);
  }
  return heuristicCards(notes, max);
}

function heuristicCards(notes: string, max: number): Flashcard[] {
  const sentences = notes
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
  const cards: Flashcard[] = [];
  for (const s of sentences) {
    if (cards.length >= max) break;
    const colon = s.match(/^([^:]{3,60}):\s*(.+)$/);
    if (colon) {
      cards.push({ front: `O que é ${colon[1].trim()}?`, back: colon[2].trim() });
      continue;
    }
    const is = s.match(/^(.{3,60}?)\s+(é|são|significa|define-se como)\s+(.+)$/i);
    if (is) {
      cards.push({ front: `${is[1].trim()} ${is[2]} o quê?`, back: is[3].replace(/[.]$/, '') });
      continue;
    }
    const words = s.split(' ');
    const idx = words.findIndex((w) => w.replace(/\W/g, '').length > 6);
    if (idx >= 0) {
      const hidden = words[idx];
      const clone = [...words];
      clone[idx] = '_____';
      cards.push({ front: clone.join(' '), back: hidden.replace(/[.,;]$/, '') });
    }
  }
  return cards;
}

/** Texto TSV aceito pelo import do Anki (frente<TAB>verso). */
export function toAnkiTsv(cards: Flashcard[]): string {
  return cards
    .map((c) => `${c.front.replace(/\t|\n/g, ' ')}\t${c.back.replace(/\t|\n/g, ' ')}`)
    .join('\n');
}
