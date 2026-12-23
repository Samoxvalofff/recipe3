import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export type Role = 'user' | 'admin';

export interface SessionUser {
  id: string;
  name: string;
  role: Role;
}

const COOKIE_NAME = 'recipes_session';

function getAuthSecret(): string {
  return process.env.AUTH_SECRET ?? 'dev-only-secret-change-in-prod-32chars';
}

const DEMO_USERS: Record<
  string,
  { id: string; name: string; password: string; role: Role }
> = {
  user: {
    id: 'u-1',
    name: 'user',
    password: process.env.DEMO_USER_PASSWORD ?? 'user123',
    role: 'user',
  },
  admin: {
    id: 'u-2',
    name: 'admin',
    password: process.env.DEMO_ADMIN_PASSWORD ?? 'admin123',
    role: 'admin',
  },
};

function sign(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(payloadB64)
    .digest('base64url');
}

export function verifyCredentials(username: string, password: string): SessionUser | null {
  const account = DEMO_USERS[username.trim().toLowerCase()];
  if (!account) return null;
  if (account.password !== password) return null;
  return { id: account.id, name: account.name, role: account.role };
}

export function encodeSessionToken(user: SessionUser): string {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
  const payloadB64 = Buffer.from(JSON.stringify({ ...user, exp })).toString('base64url');
  return `${payloadB64}.${sign(payloadB64)}`;
}

export function decodeSessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;

  const expected = sign(payloadB64);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      id?: unknown;
      name?: unknown;
      role?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now() / 1000) return null;
    if (parsed.role !== 'user' && parsed.role !== 'admin') return null;
    if (typeof parsed.id !== 'string' || typeof parsed.name !== 'string') return null;
    return { id: parsed.id, name: parsed.name, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return decodeSessionToken(store.get(COOKIE_NAME)?.value);
}

export function getSessionCookieConfig(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;