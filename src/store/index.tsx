import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  AuthUser,
  Billing,
  Discipline,
  Ephemeral,
  FocusMethod,
  Group,
  GroupType,
  Meta,
  Plan,
  Settings,
  StudySession,
  Task,
  UserData,
} from '@/types';
import { dayKey, uid } from '@/lib/format';
import {
  DELETION_GRACE_DAYS,
  FREE_AI_CARDS_PER_DAY,
  FREE_GROUP_LIMIT,
  FREE_MAX_DISCIPLINES,
  LOCK_MINUTES,
  MAX_LOGIN_ATTEMPTS,
  PREMIUM_GROUP_LIMIT,
} from '@/lib/validators';
import { seedGroups } from '@/services/groupsSeed';
import { auth, updateLocalUsername } from '@/services/auth';
import { ThemeProvider } from '@/theme';

const META_KEY = 'inflow:meta:v1';
const userKey = (id: string) => `inflow:user:v1:${id}`;

const defaultMeta: Meta = {
  onboardingSeen: false,
  userId: null,
  theme: 'light',
  attempts: { count: 0, lockedUntil: null },
};

function freshUserData(user: AuthUser | null): UserData {
  return {
    user,
    settings: {
      remindersEnabled: true,
      wifiOnlySync: true,
      dailyGoalMinutes: 120,
      sessionVisibleInGroups: true,
    },
    disciplines: [],
    sessions: [],
    groups: seedGroups(),
    allowedApps: ['Calculadora', 'Leitor de PDF'],
    plan: 'free',
    billing: 'annual',
    aiCards: { date: dayKey(new Date()), count: 0 },
    deletionRequestedAt: null,
  };
}

interface State {
  hydrated: boolean;
  meta: Meta;
  data: UserData;
}

type Action =
  | { type: 'hydrate'; meta: Meta; data: UserData }
  | { type: 'meta'; fn: (m: Meta) => Meta }
  | { type: 'data'; fn: (d: UserData) => UserData }
  | { type: 'load'; data: UserData };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { hydrated: true, meta: action.meta, data: action.data };
    case 'meta':
      return { ...state, meta: action.fn(state.meta) };
    case 'data':
      return { ...state, data: action.fn(state.data) };
    case 'load':
      return { ...state, data: action.data };
  }
}

export type Result = { ok: true } | { ok: false; error: string };
const ok: Result = { ok: true };
const fail = (error: string): Result => ({ ok: false, error });

interface Store {
  hydrated: boolean;
  meta: Meta;
  data: UserData;
  isPremium: boolean;
  groupLimit: number;
  aiCardsLeft: number;

  completeOnboarding(): void;
  setTheme(theme: 'light' | 'dark'): void;

  /** Login: carrega os dados do usuário. Retorna se a conta estava em exclusão. */
  signedIn(user: AuthUser): Promise<{ reactivated: boolean }>;
  signOut(): Promise<void>;
  loginLockRemainingMs(): number;
  registerFailedLogin(): void;
  resetLoginAttempts(): void;

  updateSettings(patch: Partial<Settings>): void;
  updateUsername(username: string): Promise<Result>;
  requestAccountDeletion(password: string): Promise<Result>;

  saveDiscipline(input: { id?: string; name: string; color: string; icon: Discipline['icon'] }): Result;
  deleteDiscipline(id: string): void;
  addTask(disciplineId: string, task: Omit<Task, 'id'>): void;
  toggleTask(disciplineId: string, taskId: string): void;
  deleteTask(disciplineId: string, taskId: string): void;

  addSession(input: { disciplineId: string | null; seconds: number; method: FocusMethod }): void;
  setAllowedApps(apps: string[]): void;

  createGroup(input: { name: string; type: GroupType; ephemeral: Ephemeral; password?: string }): Result & { id?: string };
  joinGroup(id: string, password?: string): Result;
  leaveGroup(id: string): void;
  sendMessage(groupId: string, text: string): void;

  setPlan(plan: Plan, billing?: Billing): void;
  /** Consome `n` cards do limite diário; retorna quantos foram concedidos. */
  consumeAiCards(n: number): number;
}

const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore fora do StoreProvider');
  return s;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    hydrated: false,
    meta: defaultMeta,
    data: freshUserData(null),
  });
  const ref = useRef(state);
  ref.current = state;

  /* ---------------------------------------------------------- hidratação */
  useEffect(() => {
    (async () => {
      let meta = defaultMeta;
      try {
        const raw = await AsyncStorage.getItem(META_KEY);
        if (raw) meta = { ...defaultMeta, ...(JSON.parse(raw) as Partial<Meta>) };
      } catch {}
      let data = freshUserData(null);
      if (meta.userId) {
        const user = await auth.restore(meta.userId).catch(() => null);
        if (user) {
          try {
            const raw = await AsyncStorage.getItem(userKey(user.id));
            data = raw
              ? { ...freshUserData(user), ...(JSON.parse(raw) as Partial<UserData>), user }
              : freshUserData(user);
          } catch {
            data = freshUserData(user);
          }
        } else {
          meta = { ...meta, userId: null };
        }
      }
      dispatch({ type: 'hydrate', meta, data });
    })();
  }, []);

  /* ----------------------------------------------------------- persistência */
  useEffect(() => {
    if (!state.hydrated) return;
    const t = setTimeout(() => {
      AsyncStorage.setItem(META_KEY, JSON.stringify(state.meta)).catch(() => {});
      if (state.data.user) {
        AsyncStorage.setItem(userKey(state.data.user.id), JSON.stringify(state.data)).catch(() => {});
      }
    }, 250);
    return () => clearTimeout(t);
  }, [state.hydrated, state.meta, state.data]);

  const data = useCallback((fn: (d: UserData) => UserData) => dispatch({ type: 'data', fn }), []);
  const meta = useCallback((fn: (m: Meta) => Meta) => dispatch({ type: 'meta', fn }), []);

  const isPremium = state.data.plan === 'premium';

  const store = useMemo<Store>(() => {
    const today = () => dayKey(new Date());
    const aiUsed = () =>
      state.data.aiCards.date === today() ? state.data.aiCards.count : 0;

    return {
      hydrated: state.hydrated,
      meta: state.meta,
      data: state.data,
      isPremium,
      groupLimit: isPremium ? PREMIUM_GROUP_LIMIT : FREE_GROUP_LIMIT,
      aiCardsLeft: isPremium ? Number.POSITIVE_INFINITY : Math.max(0, FREE_AI_CARDS_PER_DAY - aiUsed()),

      completeOnboarding: () => meta((m) => ({ ...m, onboardingSeen: true })),
      setTheme: (theme) => meta((m) => ({ ...m, theme })),

      async signedIn(user) {
        let loaded = freshUserData(user);
        try {
          const raw = await AsyncStorage.getItem(userKey(user.id));
          if (raw) loaded = { ...loaded, ...(JSON.parse(raw) as Partial<UserData>), user };
        } catch {}
        let reactivated = false;
        if (loaded.deletionRequestedAt) {
          const elapsedDays = (Date.now() - new Date(loaded.deletionRequestedAt).getTime()) / 86_400_000;
          if (elapsedDays > DELETION_GRACE_DAYS) {
            // Prazo vencido: os dados foram removidos, a conta recomeça vazia.
            loaded = freshUserData(user);
          } else {
            loaded = { ...loaded, deletionRequestedAt: null };
            reactivated = true;
          }
        }
        dispatch({ type: 'load', data: loaded });
        meta((m) => ({ ...m, userId: user.id, attempts: { count: 0, lockedUntil: null } }));
        return { reactivated };
      },

      async signOut() {
        const u = ref.current.data.user;
        if (u) {
          await AsyncStorage.setItem(userKey(u.id), JSON.stringify(ref.current.data)).catch(() => {});
        }
        await auth.signOut().catch(() => {});
        meta((m) => ({ ...m, userId: null }));
        dispatch({ type: 'load', data: freshUserData(null) });
      },

      loginLockRemainingMs: () => {
        const until = state.meta.attempts.lockedUntil;
        return until ? Math.max(0, until - Date.now()) : 0;
      },
      registerFailedLogin: () =>
        meta((m) => {
          const count = m.attempts.count + 1;
          return count >= MAX_LOGIN_ATTEMPTS
            ? { ...m, attempts: { count: 0, lockedUntil: Date.now() + LOCK_MINUTES * 60_000 } }
            : { ...m, attempts: { count, lockedUntil: null } };
        }),
      resetLoginAttempts: () => meta((m) => ({ ...m, attempts: { count: 0, lockedUntil: null } })),

      updateSettings: (patch) => data((d) => ({ ...d, settings: { ...d.settings, ...patch } })),

      async updateUsername(username) {
        const u = ref.current.data.user;
        if (!u) return fail('Sessão expirada.');
        try {
          await auth.updateUsername(username);
          await updateLocalUsername(u.id, username);
        } catch (e) {
          return fail(e instanceof Error ? e.message : 'Não foi possível salvar.');
        }
        data((d) => (d.user ? { ...d, user: { ...d.user, username } } : d));
        return ok;
      },

      async requestAccountDeletion(password) {
        const u = ref.current.data.user;
        if (!u) return fail('Sessão expirada.');
        const valid = await auth.verifyPassword(u.email, password);
        if (!valid) return fail('Senha incorreta.');
        // 30 dias para desistir: a conta fica pendente e é reativada ao entrar de novo.
        const pending: UserData = { ...ref.current.data, deletionRequestedAt: new Date().toISOString() };
        await AsyncStorage.setItem(userKey(u.id), JSON.stringify(pending)).catch(() => {});
        await auth.signOut().catch(() => {});
        meta((m) => ({ ...m, userId: null }));
        dispatch({ type: 'load', data: freshUserData(null) });
        return ok;
      },

      saveDiscipline({ id, name, color, icon }) {
        const clean = name.trim();
        if (!clean) return fail('Informe o nome da disciplina.');
        const list = ref.current.data.disciplines;
        if (list.some((x) => x.id !== id && x.name.toLowerCase() === clean.toLowerCase())) {
          return fail('O nome precisa ser único entre as suas disciplinas.');
        }
        if (!id && ref.current.data.plan === 'free' && list.length >= FREE_MAX_DISCIPLINES) {
          return fail(`O plano Grátis permite até ${FREE_MAX_DISCIPLINES} disciplinas.`);
        }
        data((d) => ({
          ...d,
          disciplines: id
            ? d.disciplines.map((x) => (x.id === id ? { ...x, name: clean, color, icon } : x))
            : [...d.disciplines, { id: uid(), name: clean, color, icon, tasks: [] }],
        }));
        return ok;
      },
      deleteDiscipline: (id) =>
        data((d) => ({
          ...d,
          disciplines: d.disciplines.filter((x) => x.id !== id),
          sessions: d.sessions.map((s) => (s.disciplineId === id ? { ...s, disciplineId: null } : s)),
        })),

      addTask: (disciplineId, task) =>
        data((d) => ({
          ...d,
          disciplines: d.disciplines.map((x) =>
            x.id === disciplineId ? { ...x, tasks: [...x.tasks, { ...task, id: uid() }] } : x,
          ),
        })),
      toggleTask: (disciplineId, taskId) =>
        data((d) => ({
          ...d,
          disciplines: d.disciplines.map((x) =>
            x.id === disciplineId
              ? { ...x, tasks: x.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
              : x,
          ),
        })),
      deleteTask: (disciplineId, taskId) =>
        data((d) => ({
          ...d,
          disciplines: d.disciplines.map((x) =>
            x.id === disciplineId ? { ...x, tasks: x.tasks.filter((t) => t.id !== taskId) } : x,
          ),
        })),

      addSession: ({ disciplineId, seconds, method }) => {
        if (seconds < 1) return;
        const s: StudySession = {
          id: uid(),
          disciplineId,
          seconds: Math.round(seconds),
          method,
          endedAt: new Date().toISOString(),
        };
        data((d) => ({ ...d, sessions: [...d.sessions, s] }));
      },
      setAllowedApps: (apps) => data((d) => ({ ...d, allowedApps: apps })),

      createGroup({ name, type, ephemeral, password }) {
        const clean = name.trim();
        if (!clean) return { ...fail('Informe o nome do grupo.') };
        if (type === 'password' && !(password && password.length >= 4)) {
          return { ...fail('Defina uma senha com pelo menos 4 caracteres.') };
        }
        const owner = ref.current.data.user?.username ?? 'Você';
        const group: Group = {
          id: uid(),
          name: clean,
          type,
          ephemeral,
          password: type === 'password' ? password : undefined,
          joined: true,
          pending: false,
          isOwner: true,
          members: [{ id: 'me', name: owner, role: 'Dono' }],
          messages: [],
        };
        data((d) => ({ ...d, groups: [group, ...d.groups] }));
        return { ok: true, id: group.id };
      },
      joinGroup(id, password) {
        const g = ref.current.data.groups.find((x) => x.id === id);
        if (!g) return fail('Grupo não encontrado.');
        const limit = isPremium ? PREMIUM_GROUP_LIMIT : FREE_GROUP_LIMIT;
        if (g.members.length >= limit) return fail('O grupo atingiu o limite de membros.');
        const me = ref.current.data.user?.username ?? 'Você';
        if (g.type === 'password' && g.password !== password) return fail('Senha do grupo incorreta.');
        if (g.type === 'approval') {
          data((d) => ({
            ...d,
            groups: d.groups.map((x) => (x.id === id ? { ...x, pending: true } : x)),
          }));
          return ok;
        }
        data((d) => ({
          ...d,
          groups: d.groups.map((x) =>
            x.id === id
              ? { ...x, joined: true, pending: false, members: [...x.members, { id: 'me', name: me, role: 'Membro' }] }
              : x,
          ),
        }));
        return ok;
      },
      leaveGroup: (id) =>
        data((d) => ({
          ...d,
          groups: d.groups.map((x) =>
            x.id === id
              ? {
                  ...x,
                  joined: false,
                  pending: false,
                  members: x.members.filter((m) => m.id !== 'me'),
                  messages: [
                    ...x.messages,
                    { id: uid(), author: '', text: `${d.user?.username ?? 'Você'} saiu do grupo`, at: Date.now(), system: true },
                  ],
                }
              : x,
          ),
        })),
      sendMessage: (groupId, text) => {
        const clean = text.trim();
        if (!clean) return;
        data((d) => ({
          ...d,
          groups: d.groups.map((x) =>
            x.id === groupId
              ? {
                  ...x,
                  messages: [
                    ...x.messages,
                    { id: uid(), author: d.user?.username ?? 'Você', text: clean, at: Date.now(), mine: true },
                  ],
                }
              : x,
          ),
        }));
      },

      setPlan: (plan, billing) =>
        data((d) => ({ ...d, plan, billing: billing ?? d.billing })),

      consumeAiCards(n) {
        if (ref.current.data.plan === 'premium') return n;
        const cur = ref.current.data.aiCards;
        const used = cur.date === today() ? cur.count : 0;
        const granted = Math.max(0, Math.min(n, FREE_AI_CARDS_PER_DAY - used));
        if (granted > 0) data((d) => ({ ...d, aiCards: { date: today(), count: used + granted } }));
        return granted;
      },
    };
  }, [state, isPremium, data, meta]);

  return (
    <StoreContext.Provider value={store}>
      <ThemeProvider mode={state.meta.theme}>{children}</ThemeProvider>
    </StoreContext.Provider>
  );
}
