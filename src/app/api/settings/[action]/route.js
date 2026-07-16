import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser, verifyToken, signToken } from '@/lib/auth';
import { createActivityLog } from '@/lib/activity';
import { uploadFile, deleteFile } from '@/lib/r2';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';

export async function GET(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. GET /api/settings/fee
    if (action === 'fee') {
      const table = currentUser.role === 'doctor' ? 'doctors' : 'nurses';
      let doctorId = currentUser.id;

      if (currentUser.role === 'nurse') {
        const nurse = await db.prepare('SELECT doctor_id FROM nurses WHERE id = ?').bind(currentUser.id).first();
        doctorId = nurse?.doctor_id || '';
      }

      const settings = await db.prepare('SELECT consultation_fee FROM settings WHERE doctor_id = ?').bind(doctorId).first();
      return NextResponse.json({ consultationFee: settings?.consultation_fee ?? 15000.0 });
    }

    // 2. GET /api/settings/my-nurse
    if (action === 'my-nurse') {
      if (currentUser.role !== 'doctor') {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }

      const nurse = await db.prepare('SELECT id, username, two_factor_enabled FROM nurses WHERE doctor_id = ?').bind(currentUser.id).first();
      if (!nurse) {
        return NextResponse.json(null);
      }

      return NextResponse.json({
        id: nurse.id,
        _id: nurse.id,
        username: nurse.username,
        twoFactorEnabled: nurse.two_factor_enabled === 1,
      });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Settings Action GET error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const table = currentUser.role === 'doctor' ? 'doctors' : 'nurses';

    // 1. POST /api/settings/change-password
    if (action === 'change-password') {
      const { currentPassword, newPassword } = await request.json();
      const user = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(currentUser.id).first();

      const match = await bcrypt.compare(currentPassword, user.password_hash);
      if (!match) {
        return NextResponse.json({ error: 'Invalid current password' }, { status: 401 });
      }

      if (user.two_factor_enabled === 1) {
        // Return temporary 2FA token
        const tempToken = await signToken({
          id: user.id,
          role: currentUser.role,
          twoFA: true,
          newPassword,
        }, '5m');

        return NextResponse.json({ twoFactorRequired: true, tempToken, username: user.username });
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await db.prepare(`UPDATE ${table} SET password_hash = ? WHERE id = ?`).bind(newHash, currentUser.id).run();

      await createActivityLog('settings', user.username, 'Password changed successfully.');
      return NextResponse.json({ success: true });
    }

    // 2. POST /api/settings/verify-2fa-password-change
    if (action === 'verify-2fa-password-change') {
      const { token, tempToken } = await request.json();

      let payload;
      try {
        payload = await verifyToken(tempToken);
      } catch (err) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }

      if (!payload || !payload.twoFA || !payload.newPassword) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }

      const tableForPayload = payload.role === 'doctor' ? 'doctors' : 'nurses';
      const user = await db.prepare(`SELECT * FROM ${tableForPayload} WHERE id = ?`).bind(payload.id).first();

      const verified = speakeasy.totp.verify({
        secret: user.two_factor_secret,
        encoding: 'base32',
        token,
      });

      if (!verified) {
        return NextResponse.json({ error: 'Invalid 2FA code' }, { status: 401 });
      }

      const newHash = await bcrypt.hash(payload.newPassword, 10);
      await db.prepare(`UPDATE ${tableForPayload} SET password_hash = ? WHERE id = ?`).bind(newHash, payload.id).run();

      await createActivityLog('settings', user.username, 'Password changed via 2FA successfully.');
      return NextResponse.json({ success: true });
    }

    // 3. POST /api/settings/profile-photo
    if (action === 'profile-photo') {
      const formData = await request.formData();
      const file = formData.get('profilePhoto');
      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }

      const buffer = await file.arrayBuffer();
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const extension = file.name.substring(file.name.lastIndexOf('.'));
      const filename = `${uniqueSuffix}-${currentUser.id}${extension}`;

      const filePath = await uploadFile('profile', filename, buffer, file.type);

      // Get old photo to delete
      const user = await db.prepare(`SELECT profile_photo, username FROM ${table} WHERE id = ?`).bind(currentUser.id).first();
      if (user?.profile_photo) {
        await deleteFile(user.profile_photo);
      }

      // Update db
      await db.prepare(`UPDATE ${table} SET profile_photo = ? WHERE id = ?`).bind(filePath, currentUser.id).run();

      return NextResponse.json({ filePath, username: user.username });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Settings Action POST error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
