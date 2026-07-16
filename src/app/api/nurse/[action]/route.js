import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { createActivityLog } from '@/lib/activity';
import bcrypt from 'bcryptjs';

export async function GET(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // GET /api/nurse/check
    if (action === 'check') {
      const nurse = await db.prepare('SELECT id FROM nurses WHERE doctor_id = ?').bind(currentUser.id).first();
      return NextResponse.json({ exists: !!nurse });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Nurse API error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // POST /api/nurse/create
    if (action === 'create') {
      const { username, password } = await request.json();

      // Check if nurse exists
      const existing = await db.prepare('SELECT id FROM nurses WHERE doctor_id = ?').bind(currentUser.id).first();
      if (existing) {
        return NextResponse.json({ error: 'This doctor already has a nurse assigned' }, { status: 400 });
      }

      // Check if username exists globally
      const dup = await db.prepare('SELECT id FROM nurses WHERE username = ?').bind(username).first();
      if (dup) {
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

    // POST /api/nurse/update
    if (action === 'update') {
      const { username, password } = await request.json();

      const nurse = await db.prepare('SELECT * FROM nurses WHERE doctor_id = ?').bind(currentUser.id).first();
      if (!nurse) {
        return NextResponse.json({ error: 'Nurse not found' }, { status: 404 });
      }

      if (username) {
        await db.prepare('UPDATE nurses SET username = ? WHERE id = ?').bind(username, nurse.id).run();
      }

      if (password) {
        const passwordHash = await bcrypt.hash(password, 10);
        await db.prepare('UPDATE nurses SET password_hash = ? WHERE id = ?').bind(passwordHash, nurse.id).run();
      }

      const updated = await db.prepare('SELECT username FROM nurses WHERE id = ?').bind(nurse.id).first();
      await createActivityLog('settings', updated.username, 'Nurse details updated successfully.');

      return NextResponse.json({ message: 'Nurse updated successfully' });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Nurse API error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
