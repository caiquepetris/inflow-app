export const USERNAME_MAX = 15;
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;
export const FREE_MAX_DISCIPLINES = 20;
export const FREE_AI_CARDS_PER_DAY = 5;
export const FREE_GROUP_LIMIT = 30;
export const PREMIUM_GROUP_LIMIT = 1000;
export const DELETION_GRACE_DAYS = 30;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Informe seu e-mail.';
  if (!EMAIL_RE.test(email.trim())) return 'E-mail inválido.';
  return null;
}

/** Regra do documento: letras e números (mínimo 8). */
export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Use pelo menos 8 caracteres.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use letras e números.';
  return null;
}

export function validateUsername(name: string): string | null {
  const n = name.trim();
  if (!n) return 'Informe um nome de usuário.';
  if (n.length > USERNAME_MAX) return `Até ${USERNAME_MAX} caracteres.`;
  return null;
}
