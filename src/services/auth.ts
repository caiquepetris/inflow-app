import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { AuthUser } from '@/types';
import { uid } from '@/lib/format';
import { supabase } from './supabase';

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_in_use'
  | 'confirm_email'
  | 'network'
  | 'unknown';

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export interface AuthService {
  restore(userId: string | null): Promise<AuthUser | null>;
  signUp(username: string, email: string, password: string): Promise<AuthUser>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  /** Envia o link de recuperação (expira em 15 min no backend). */
  resetPassword(email: string): Promise<void>;
  updateUsername(username: string): Promise<void>;
  /** Confere a senha atual (usada para confirmar a exclusão da conta). */
  verifyPassword(email: string, password: string): Promise<boolean>;
}

/* ------------------------------------------------------------- Supabase */

const supabaseAuth: AuthService = {
  async restore() {
    const { data } = await supabase!.auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    return {
      id: u.id,
      email: u.email ?? '',
      username: (u.user_metadata?.username as string | undefined) ?? (u.email ?? '').split('@')[0],
    };
  },
  async signUp(username, email, password) {
    const { data, error } = await supabase!.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    if (error) {
      if (/registered|already/i.test(error.message)) {
        throw new AuthError('email_in_use', 'Este e-mail já tem uma conta.');
      }
      throw new AuthError('unknown', error.message);
    }
    if (!data.session || !data.user) {
      throw new AuthError('confirm_email', 'Enviamos um e-mail para confirmar sua conta.');
    }
    return { id: data.user.id, email, username };
  },
  async signIn(email, password) {
    const { data, error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new AuthError('invalid_credentials', 'E-mail ou senha incorretos.');
    }
    const u = data.user;
    return {
      id: u.id,
      email,
      username: (u.user_metadata?.username as string | undefined) ?? email.split('@')[0],
    };
  },
  async signOut() {
    await supabase!.auth.signOut();
  },
  async resetPassword(email) {
    const { error } = await supabase!.auth.resetPasswordForEmail(email);
    if (error) throw new AuthError('unknown', error.message);
  },
  async updateUsername(username) {
    const { error } = await supabase!.auth.updateUser({ data: { username } });
    if (error) throw new AuthError('unknown', error.message);
  },
  async verifyPassword(email, password) {
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    return !error;
  },
};

/* ---------------------------------------------------------------- Local */
/**
 * Modo local (sem backend): contas ficam só neste aparelho, com a senha
 * guardada como SHA-256 salgado pelo e-mail. Serve para desenvolvimento e
 * demonstração. Em produção configure o Supabase.
 */

interface LocalAccount {
  id: string;
  email: string;
  username: string;
  hash: string;
}

const ACCOUNTS_KEY = 'inflow:accounts';

async function readAccounts(): Promise<LocalAccount[]> {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return raw ? (JSON.parse(raw) as LocalAccount[]) : [];
}

const writeAccounts = (a: LocalAccount[]) => AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(a));

const hashPassword = (email: string, password: string) =>
  Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${email.trim().toLowerCase()}::${password}`,
  );

const toUser = (a: LocalAccount): AuthUser => ({ id: a.id, email: a.email, username: a.username });

const localAuth: AuthService = {
  async restore(userId) {
    if (!userId) return null;
    const acc = (await readAccounts()).find((a) => a.id === userId);
    return acc ? toUser(acc) : null;
  },
  async signUp(username, email, password) {
    const accounts = await readAccounts();
    const normalized = email.trim().toLowerCase();
    if (accounts.some((a) => a.email === normalized)) {
      throw new AuthError('email_in_use', 'Este e-mail já tem uma conta.');
    }
    const acc: LocalAccount = {
      id: uid(),
      email: normalized,
      username: username.trim(),
      hash: await hashPassword(normalized, password),
    };
    await writeAccounts([...accounts, acc]);
    return toUser(acc);
  },
  async signIn(email, password) {
    const normalized = email.trim().toLowerCase();
    const acc = (await readAccounts()).find((a) => a.email === normalized);
    if (!acc || acc.hash !== (await hashPassword(normalized, password))) {
      throw new AuthError('invalid_credentials', 'E-mail ou senha incorretos.');
    }
    return toUser(acc);
  },
  async signOut() {},
  async resetPassword() {
    // Sem backend não há e-mail para enviar; a tela mostra a confirmação mesmo assim
    // (não revelamos se o e-mail existe).
  },
  async updateUsername() {},
  async verifyPassword(email, password) {
    try {
      await localAuth.signIn(email, password);
      return true;
    } catch {
      return false;
    }
  },
};

/** Persiste a mudança de nome no modo local. */
export async function updateLocalUsername(userId: string, username: string) {
  if (supabase) return;
  const accounts = await readAccounts();
  await writeAccounts(accounts.map((a) => (a.id === userId ? { ...a, username } : a)));
}

export const auth: AuthService = supabase ? supabaseAuth : localAuth;
export const authMode: 'supabase' | 'local' = supabase ? 'supabase' : 'local';
