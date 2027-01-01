import { cookies } from 'next/headers';
import { hashToken } from '@/lib/crypto';
import { SESSION_COOKIE } from '@/lib/auth/session-cookie';

export async function getSessionTokenHash() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? hashToken(token) : null;
}
