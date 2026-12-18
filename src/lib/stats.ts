import type { Discipline, StudySession } from '@/types';
import { addDays, dayKey, startOfDay, startOfWeek } from './format';

export type Range = 'dia' | 'semana' | 'mes';

export interface Bar {
  label: string;
  seconds: number;
  highlight?: boolean;
}

const sum = (list: StudySession[]) => list.reduce((acc, s) => acc + s.seconds, 0);

export function secondsOnDay(sessions: StudySession[], day: Date): number {
  const key = dayKey(day);
  return sum(sessions.filter((s) => dayKey(s.endedAt) === key));
}

export function rangeBounds(range: Range, now = new Date()): { from: Date; to: Date } {
  const today = startOfDay(now);
  if (range === 'dia') return { from: today, to: addDays(today, 1) };
  if (range === 'semana') {
    const from = startOfWeek(now);
    return { from, to: addDays(from, 7) };
  }
  return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: new Date(now.getFullYear(), now.getMonth() + 1, 1) };
}

export function sessionsInRange(sessions: StudySession[], range: Range, now = new Date()) {
  const { from, to } = rangeBounds(range, now);
  return sessions.filter((s) => {
    const t = new Date(s.endedAt).getTime();
    return t >= from.getTime() && t < to.getTime();
  });
}

/** Barras do gráfico: dia = por disciplina; semana = seg a dom; mês = semanas do mês. */
export function buildBars(
  sessions: StudySession[],
  disciplines: Discipline[],
  range: Range,
  now = new Date(),
): Bar[] {
  const inRange = sessionsInRange(sessions, range, now);
  if (range === 'dia') {
    return disciplines
      .map((d) => ({ label: d.name.slice(0, 3), seconds: sum(inRange.filter((s) => s.disciplineId === d.id)) }))
      .filter((b) => b.seconds > 0);
  }
  if (range === 'semana') {
    const monday = startOfWeek(now);
    const labels = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
    return labels.map((label, i) => {
      const day = addDays(monday, i);
      return { label, seconds: secondsOnDay(sessions, day), highlight: dayKey(day) === dayKey(now) };
    });
  }
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const buckets: Bar[] = [];
  for (let w = 0; w < 5; w++) {
    const from = addDays(first, w * 7);
    if (from.getMonth() !== first.getMonth()) break;
    const to = addDays(from, 7);
    buckets.push({
      label: `S${w + 1}`,
      seconds: sum(
        inRange.filter((s) => {
          const t = new Date(s.endedAt).getTime();
          return t >= from.getTime() && t < to.getTime();
        }),
      ),
      highlight: now >= from && now < to,
    });
  }
  return buckets;
}

/** Dias seguidos com estudo, contando até hoje (ou até ontem, se hoje ainda não estudou). */
export function streak(sessions: StudySession[], now = new Date()): number {
  const days = new Set(sessions.map((s) => dayKey(s.endedAt)));
  let cursor = startOfDay(now);
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function mostStudied(
  sessions: StudySession[],
  disciplines: Discipline[],
): Discipline | null {
  const totals = new Map<string, number>();
  for (const s of sessions) {
    if (s.disciplineId) totals.set(s.disciplineId, (totals.get(s.disciplineId) ?? 0) + s.seconds);
  }
  let best: [string, number] | null = null;
  for (const entry of totals) if (!best || entry[1] > best[1]) best = entry;
  return best ? (disciplines.find((d) => d.id === best![0]) ?? null) : null;
}

export const totalSeconds = sum;
