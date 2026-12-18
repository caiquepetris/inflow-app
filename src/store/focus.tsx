import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { useRouter } from 'expo-router';
import type { FocusMethod } from '@/types';
import { useStore } from './index';

export const POMODORO_SECONDS = 25 * 60;

export interface FocusSummary {
  disciplineId: string | null;
  method: FocusMethod;
  seconds: number;
  finishedAt: number;
  completed: boolean;
}

interface Active {
  disciplineId: string | null;
  method: FocusMethod;
  /** Segundos acumulados antes da pausa atual. */
  accumulated: number;
  /** Instante em que o trecho corrente começou (null = pausado). */
  runningSince: number | null;
}

interface FocusApi {
  active: Active | null;
  /** Segundos decorridos. */
  elapsed: number;
  /** Segundos restantes (Pomodoro) ou null (livre). */
  remaining: number | null;
  paused: boolean;
  summary: FocusSummary | null;
  start(disciplineId: string | null, method: FocusMethod): void;
  togglePause(): void;
  /** Encerra e salva a sessão; retorna o resumo. */
  finish(completed?: boolean): FocusSummary | null;
  clearSummary(): void;
}

const FocusContext = createContext<FocusApi | null>(null);

export function useFocus(): FocusApi {
  const c = useContext(FocusContext);
  if (!c) throw new Error('useFocus fora do FocusProvider');
  return c;
}

function elapsedOf(a: Active | null, now: number) {
  if (!a) return 0;
  return a.accumulated + (a.runningSince ? (now - a.runningSince) / 1000 : 0);
}

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const { addSession } = useStore();
  const router = useRouter();
  const [active, setActive] = useState<Active | null>(null);
  const [now, setNow] = useState(Date.now());
  const [summary, setSummary] = useState<FocusSummary | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  // Relógio de 1 s enquanto há sessão.
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  const elapsed = elapsedOf(active, now);
  const remaining = active?.method === 'pomodoro' ? Math.max(0, POMODORO_SECONDS - elapsed) : null;

  const finish = useCallback(
    (completed = false): FocusSummary | null => {
      const a = activeRef.current;
      if (!a) return null;
      const seconds = Math.min(
        elapsedOf(a, Date.now()),
        a.method === 'pomodoro' ? POMODORO_SECONDS : Number.POSITIVE_INFINITY,
      );
      addSession({ disciplineId: a.disciplineId, seconds, method: a.method });
      const result: FocusSummary = {
        disciplineId: a.disciplineId,
        method: a.method,
        seconds,
        finishedAt: Date.now(),
        completed,
      };
      setActive(null);
      setSummary(result);
      return result;
    },
    [addSession],
  );

  // Pomodoro terminou sozinho.
  useEffect(() => {
    if (active?.method === 'pomodoro' && remaining === 0 && active.runningSince) {
      finish(true);
      router.replace('/foco/resumo');
    }
  }, [active, remaining, finish, router]);

  // Simulação do bloqueio: ao sair do app durante o foco, mostra a tela de app bloqueado.
  // (Bloqueio real de outros apps exige permissões nativas de Android: veja o README.)
  useEffect(() => {
    let leftAt: number | null = null;
    const sub = AppState.addEventListener('change', (next) => {
      const a = activeRef.current;
      if (!a || !a.runningSince) {
        leftAt = null;
        return;
      }
      if (next === 'background' || next === 'inactive') {
        leftAt = Date.now();
      } else if (next === 'active' && leftAt) {
        leftAt = null;
        router.push('/foco/bloqueado');
      }
    });
    return () => sub.remove();
  }, [router]);

  const api = useMemo<FocusApi>(
    () => ({
      active,
      elapsed,
      remaining,
      paused: !!active && !active.runningSince,
      summary,
      start(disciplineId, method) {
        setSummary(null);
        setNow(Date.now());
        setActive({ disciplineId, method, accumulated: 0, runningSince: Date.now() });
      },
      togglePause() {
        setActive((a) => {
          if (!a) return a;
          return a.runningSince
            ? { ...a, accumulated: elapsedOf(a, Date.now()), runningSince: null }
            : { ...a, runningSince: Date.now() };
        });
      },
      finish,
      clearSummary: () => setSummary(null),
    }),
    [active, elapsed, remaining, summary, finish],
  );

  return <FocusContext.Provider value={api}>{children}</FocusContext.Provider>;
}
