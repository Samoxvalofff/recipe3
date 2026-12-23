'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  encodeSessionToken,
  getSessionCookieConfig,
  SESSION_COOKIE_NAME,
  verifyCredentials,
} from '@/lib/auth';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Введите логин'),
  password: z.string().min(1, 'Введите пароль'),
});

export interface AuthActionState {
  error?: string;
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Неверные данные входа' };
  }

  const user = verifyCredentials(parsed.data.username, parsed.data.password);
  if (!user) {
    return { error: 'Неверный логин или пароль' };
  }

  const cookieStore = await cookies();
  const cfg = getSessionCookieConfig(encodeSessionToken(user));
  cookieStore.set(cfg.name, cfg.value, cfg);

  redirect('/');
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect('/login');
}