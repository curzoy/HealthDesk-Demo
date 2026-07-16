import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { signToken, verifyToken, getSessionUser, setSessionToken, clearSessionToken } from '@/lib/auth';
import { createActivityLog } from '@/lib/activity';
import bcrypt from 'bcryptjs';

const MASTER_PASSWORD = process.env.MASTER_PASSWORD || 'master123';

export async function POST(request, { params }) {
  const db = await getDB();
  const { action } = await params;
  const actionPath = action.join('/');

  try {
    // 1. POST /api/auth/login
    if (actionPath === 'login') {
      const { username, password } = await request.json();

      // Check doctor
      let user = await db.prepare('SELECT * FROM doctors WHERE username = ?').bind(username).first();
      let role = 'doctor';

      if (!user) {
        // Check nurse
        user = await db.prepare('SELECT * FROM nurses WHERE username = ?').bind(username).first();
        role = 'nurse';
      }

      if (!user) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      if (user.two_factor_enabled === 1) {
        const tempToken = await signToken({ id: user.id, username: user.username, twoFA: true, role }, '5m');
        return NextResponse.json({ twoFactorRequired: true, tempToken });
      }

      // No 2FA, log in
      const token = await signToken({
        id: user.id,
        username: user.username,
        role,
        licenseExpiresAt: user.license_expires_at || null
      });

      await setSessionToken(token);
      await createActivityLog('settings', user.username, `${role.charAt(0).toUpperCase() + role.slice(1)} logged in successfully.`);

      return NextResponse.json({ success: true });
    }

    // 2. POST /api/auth/logout
    if (actionPath === 'logout') {
      await clearSessionToken();
      await createActivityLog('settings', 'User', 'a user logged out successfully.');
      return NextResponse.json({ success: true });
    }

    // 3. POST /api/auth/create-doctor
    if (actionPath === 'create-doctor') {
      const { username, password, masterPassword } = await request.json();

      if (masterPassword !== MASTER_PASSWORD) {
        return NextResponse.json({ error: 'Unauthorized: Invalid master password' }, { status: 403 });
      }

      const existing = await db.prepare('SELECT * FROM doctors WHERE username = ?').bind(username).first();
      if (existing) {
        return NextResponse.json({ error: 'Doctor already exists' }, { status: 400 });
      }

      const doctorId = `doc-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const passwordHash = await bcrypt.hash(password, 10);
      const oneYearLater = new Date();
      oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
      const licenseExpiresAt = oneYearLater.toISOString();

      await db.prepare(`
        INSERT INTO doctors (id, username, password_hash, two_factor_enabled, two_factor_secret, license_expires_at, profile_photo)
        VALUES (?, ?, ?, 0, '', ?, '')
      `).bind(doctorId, username, passwordHash, licenseExpiresAt).run();

      await db.prepare(`
        INSERT INTO settings (id, doctor_id, consultation_fee)
        VALUES (?, ?, 15000.0)
      `).bind(`settings-${doctorId}`, doctorId).run();

      return NextResponse.json({ success: true, doctorId });
    }

    // 4. POST /api/auth/nurses (Create Nurse)
    if (actionPath === 'nurses') {
      const currentUser = await getSessionUser();
      if (!currentUser || currentUser.role !== 'doctor') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }

      const { username, password } = await request.json();

      const existing = await db.prepare('SELECT * FROM nurses WHERE username = ?').bind(username).first();
      if (existing) {
        return NextResponse.json({ error: 'Nurse username already exists' }, { status: 400 });
      }

      const nurseId = `nurse-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const passwordHash = await bcrypt.hash(password, 10);

      await db.prepare(`
        INSERT INTO nurses (id, doctor_id, username, password_hash, two_factor_enabled, two_factor_secret, profile_photo)
        VALUES (?, ?, ?, ?, 0, '', '')
      `).bind(nurseId, currentUser.id, username, passwordHash).run();

      await createActivityLog('settings', username, 'New nurse created and assigned to the doctor.');

      return NextResponse.json({ id: nurseId, username }, { status: 201 });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('API Auth Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  const db = await getDB();
  const { action } = await params;
  const actionPath = action.join('/');

  try {
    // 1. GET /api/auth/me
    if (actionPath === 'me') {
      const currentUser = await getSessionUser();
      if (!currentUser) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }

      let userDetails = null;
      if (currentUser.role === 'doctor') {
        userDetails = await db.prepare('SELECT username, profile_photo FROM doctors WHERE id = ?').bind(currentUser.id).first();
      } else if (currentUser.role === 'nurse') {
        userDetails = await db.prepare('SELECT username, profile_photo FROM nurses WHERE id = ?').bind(currentUser.id).first();
      }

      if (!userDetails) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
      }

      return NextResponse.json({
        id: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        profilePhoto: userDetails.profile_photo,
      });
    }

    // 2. GET /api/auth/check-auth
    if (actionPath === 'check-auth') {
      const currentUser = await getSessionUser();
      if (!currentUser) {
        return NextResponse.json({ loggedIn: false }, { status: 401 });
      }
      return NextResponse.json({ loggedIn: true, user: currentUser });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('API Auth Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const db = await getDB();
  const { action } = await params;
  const actionPath = action.join('/');

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. PUT /api/auth/doctor/change-password
    if (actionPath === 'doctor/change-password') {
      if (currentUser.role !== 'doctor') {
        return NextResponse.json({ error: 'Only doctors can change doctor password' }, { status: 403 });
      }

      const { currentPassword, newPassword } = await request.json();
      const doctor = await db.prepare('SELECT * FROM doctors WHERE id = ?').bind(currentUser.id).first();

      const match = await bcrypt.compare(currentPassword, doctor.password_hash);
      if (!match) {
        return NextResponse.json({ error: 'Incorrect current password' }, { status: 401 });
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await db.prepare('UPDATE doctors SET password_hash = ? WHERE id = ?').bind(newHash, currentUser.id).run();

      await createActivityLog('settings', doctor.username, 'Doctor password changed successfully.');
      return NextResponse.json({ success: true });
    }

    // 2. PUT /api/auth/doctor/2fa
    if (actionPath === 'doctor/2fa') {
      if (currentUser.role !== 'doctor') {
        return NextResponse.json({ error: 'Only doctors can edit doctor 2FA' }, { status: 403 });
      }

      const { enabled, pin } = await request.json();

      if (enabled) {
        if (!pin) return NextResponse.json({ error: '2FA pin required' }, { status: 400 });
        const pinHash = await bcrypt.hash(pin, 10);
        await db.prepare('UPDATE doctors SET two_factor_enabled = 1, two_factor_secret = ? WHERE id = ?').bind(pinHash, currentUser.id).run();
      } else {
        await db.prepare('UPDATE doctors SET two_factor_enabled = 0, two_factor_secret = "" WHERE id = ?').bind(currentUser.id).run();
      }

      await createActivityLog('settings', currentUser.username, `Two-factor authentication ${enabled ? 'enabled' : 'disabled'} successfully.`);
      return NextResponse.json({ success: true, twoFactorEnabled: enabled });
    }

    // 3. PUT /api/auth/nurses/:id
    if (action.length === 2 && action[0] === 'nurses') {
      if (currentUser.role !== 'doctor') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }

      const nurseId = action[1];
      const { username, password } = await request.json();

      if (username) {
        await db.prepare('UPDATE nurses SET username = ? WHERE id = ?').bind(username, nurseId).run();
      }
      if (password) {
        const passwordHash = await bcrypt.hash(password, 10);
        await db.prepare('UPDATE nurses SET password_hash = ? WHERE id = ?').bind(passwordHash, nurseId).run();
      }

      const updated = await db.prepare('SELECT id, username FROM nurses WHERE id = ?').bind(nurseId).first();
      await createActivityLog('settings', updated.username, 'Nurse details updated successfully.');
      return NextResponse.json(updated);
    }

    // 4. PUT /api/auth/nurses/:id/2fa
    if (action.length === 3 && action[0] === 'nurses' && action[2] === '2fa') {
      if (currentUser.role !== 'doctor') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }

      const nurseId = action[1];
      const { enabled } = await request.json();

      await db.prepare('UPDATE nurses SET two_factor_enabled = ? WHERE id = ?').bind(enabled ? 1 : 0, nurseId).run();

      const nurse = await db.prepare('SELECT username FROM nurses WHERE id = ?').bind(nurseId).first();
      await createActivityLog('settings', nurse.username, `Two-factor authentication ${enabled ? 'enabled' : 'disabled'} successfully.`);

      return NextResponse.json({ success: true, twoFactorEnabled: enabled });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('API Auth Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
