import type { IconName } from '@/components/Icon';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  done: boolean;
}

export interface Discipline {
  id: string;
  name: string;
  color: string;
  icon: IconName;
  tasks: Task[];
}

export type FocusMethod = 'pomodoro' | 'livre';

export interface StudySession {
  id: string;
  disciplineId: string | null;
  seconds: number;
  method: FocusMethod;
  /** ISO do término. */
  endedAt: string;
}

export type GroupType = 'public' | 'password' | 'approval';
export type Ephemeral = 'off' | '24h' | '7d';
export type MemberRole = 'Dono' | 'Moderador' | 'Membro';

export interface GroupMember {
  id: string;
  name: string;
  role: MemberRole;
  /** Tempo da sessão em andamento (se estiver estudando e visível). */
  studyingSeconds?: number;
}

export interface Message {
  id: string;
  author: string;
  text: string;
  at: number;
  system?: boolean;
  mine?: boolean;
}

export interface Group {
  id: string;
  name: string;
  type: GroupType;
  ephemeral: Ephemeral;
  members: GroupMember[];
  messages: Message[];
  /** Senha do grupo (somente mock local; no backend fica em hash). */
  password?: string;
  joined: boolean;
  pending: boolean;
  isOwner?: boolean;
}

export interface Settings {
  remindersEnabled: boolean;
  wifiOnlySync: boolean;
  dailyGoalMinutes: number;
  sessionVisibleInGroups: boolean;
}

export type Plan = 'free' | 'premium';
export type Billing = 'monthly' | 'annual';

/** Dados persistidos por usuário. */
export interface UserData {
  user: AuthUser | null;
  settings: Settings;
  disciplines: Discipline[];
  sessions: StudySession[];
  groups: Group[];
  allowedApps: string[];
  plan: Plan;
  billing: Billing;
  aiCards: { date: string; count: number };
  deletionRequestedAt: string | null;
}

/** Dados do dispositivo (antes do login). */
export interface Meta {
  onboardingSeen: boolean;
  userId: string | null;
  theme: 'light' | 'dark';
  attempts: { count: number; lockedUntil: number | null };
}

export const ALLOWED_APP_CATALOG = [
  'Calculadora',
  'Leitor de PDF',
  'Navegador educacional',
  'Mensagens',
  'Vídeos',
  'Jogos',
] as const;
