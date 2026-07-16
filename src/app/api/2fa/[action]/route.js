import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser, signToken, setSessionToken } from '@/lib/auth';
import { createActivityLog } from '@/lib/activity';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';

export async function GET(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // GET /api/2fa/generate
    if (action === 'generate') {
      const table = currentUser.role === 'doctor' ? 'doctors' : 'nurses';
      const user = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(currentUser.id).first();

      if (user.two_factor_enabled === 1) {
        return NextResponse.json({ alreadyEnabled: true });
      }

      // Generate secret
      const secret = speakeasy.generateSecret({
        name: `HealthDesk (${user.username})`,
        length: 20,
      });

      const qrCode = await qrcode.toDataURL(secret.otpauth_url);

      // Save secret temporarily
      await db.prepare(`UPDATE ${table} SET two_factor_secret = ? WHERE id = ?`).bind(secret.base32, currentUser.id).run();

      return NextResponse.json({
        qrCode,
        secret: secret.base32,
        alreadyEnabled: false,
      });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('2FA API Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    // 1. POST /api/2fa/verify (During Login verification)
    if (action === 'verify') {
      const { token, tempToken } = await request.json();

      let payload;
      try {
        payload = jwt.verify(tempToken, JWT_SECRET);
      } catch (err) {
        return NextResponse.json({ error: 'Invalid or expired temporary token' }, { status: 401 });
      }

      if (!payload.twoFA) {
        return NextResponse.json({ error: 'Invalid temporary token' }, { status: 401 });
      }

      const table = payload.role === 'doctor' ? 'doctors' : 'nurses';
      const user = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(payload.id).first();

      if (!user || !user.two_factor_secret || user.two_factor_enabled !== 1) {
        return NextResponse.json({ error: '2FA not enabled' }, { status: 401 });
      }

      const verified = speakeasy.totp.verify({
        secret: user.two_factor_secret,
        encoding: 'base32',
        token,
        window: 1, // Allow 1-step window clock drift
      });

      if (!verified) {
        return NextResponse.json({ error: 'Invalid 2FA code' }, { status: 401 });
      }

      // Generate final access token
      const finalToken = await signToken({
        id: user.id,
        username: user.username,
        role: payload.role,
        licenseExpiresAt: user.license_expires_at || null,
      });

      await setSessionToken(finalToken);
      return NextResponse.json({ success: true });
    }

    // Session user required for following endpoints
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const table = currentUser.role === 'doctor' ? 'doctors' : 'nurses';

    // 2. POST /api/2fa/setup
    if (action === 'setup') {
      const { token } = await request.json();
      const user = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(currentUser.id).first();

      if (!user.two_factor_secret) {
        return NextResponse.json({ error: '2FA secret not generated' }, { status: 400 });
      }

      const verified = speakeasy.totp.verify({
        secret: user.two_factor_secret,
        encoding: 'base32',
        token,
        window: 1,
      });

      if (!verified) {
        return NextResponse.json({ error: 'Invalid 2FA code' }, { status: 400 });
      }

      await db.prepare(`UPDATE ${table} SET two_factor_enabled = 1 WHERE id = ?`).bind(currentUser.id).run();
      await createActivityLog('settings', user.username, '2FA has been enabled.');

      return NextResponse.json({ success: true, message: '2FA enabled successfully' });
    }

    // 3. POST /api/2fa/disable
    if (action === 'disable') {
      const { token } = await request.json();
      const user = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(currentUser.id).first();

      if (user.two_factor_enabled !== 1 || !user.two_factor_secret) {
        return NextResponse.json({ error: '2FA not enabled' }, { status: 400 });
      }

      const verified = speakeasy.totp.verify({
        secret: user.two_factor_secret,
        encoding: 'base32',
        token,
        window: 1,
      });

      if (!verified) {
        return NextResponse.json({ error: 'Invalid 2FA code' }, { status: 400 });
      }

      await db.prepare(`UPDATE ${table} SET two_factor_enabled = 0, two_factor_secret = '' WHERE id = ?`).bind(currentUser.id).run();
      await createActivityLog('settings', user.username, '2FA has been disabled.');

      return NextResponse.json({ success: true, message: '2FA disabled successfully' });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('2FA API Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
