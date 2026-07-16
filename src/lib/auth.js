import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';

export async function signToken(payload, expiresIn = '5h') {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export async function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  if (!token) return null;

  const decoded = await verifyToken(token);
  if (!decoded) return null;

  if (decoded.role === 'doctor' && decoded.licenseExpiresAt) {
    const expiry = new Date(decoded.licenseExpiresAt);
    if (expiry < new Date()) {
      return { ...decoded, licenseExpired: true };
    }
  }

  // Implement rolling session (extend cookie by 5 hours on active usage)
  try {
    cookieStore.set('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 5 * 60 * 60, // 5 hours in seconds
      path: '/',
    });
  } catch (e) {
    // Ignore error when called in read-only contexts like Server Components layout rendering
  }

  return decoded;
}

export async function setSessionToken(token) {
  const cookieStore = await cookies();
  cookieStore.set('access_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 5 * 60 * 60, // 5 hours in seconds
    path: '/',
  });
}

export async function clearSessionToken() {
  const cookieStore = await cookies();
  cookieStore.delete('access_token');
}
