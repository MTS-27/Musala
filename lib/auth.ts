import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'musalla_secret_key_change_in_production_987654321'
);

export async function createSession(email: string) {
  const token = await new SignJWT({ email, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET_KEY);

  try {
    const cookieStore = cookies();
    cookieStore.set('musalla_admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });
  } catch (err) {
    console.warn('Error setting session cookie:', err);
  }

  return token;
}

export async function verifySession() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('musalla_admin_session')?.value;

    if (!token) return null;

    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as { email: string; role: string };
  } catch (err) {
    return null;
  }
}

export async function destroySession() {
  try {
    const cookieStore = cookies();
    cookieStore.delete('musalla_admin_session');
  } catch (err) {
    console.warn('Error deleting session cookie:', err);
  }
}
