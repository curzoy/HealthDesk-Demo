import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { createActivityLog } from '@/lib/activity';

// PUT /api/settings
export async function PUT(request) {
  const db = await getDB();

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { consultationFee } = await request.json();
    const fee = Number(consultationFee || 15000);

    const existing = await db.prepare('SELECT * FROM settings WHERE doctor_id = ?').bind(currentUser.id).first();
    if (existing) {
      await db.prepare('UPDATE settings SET consultation_fee = ? WHERE doctor_id = ?').bind(fee, currentUser.id).run();
    } else {
      const settingsId = `set-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      await db.prepare('INSERT INTO settings (id, doctor_id, consultation_fee) VALUES (?, ?, ?)')
        .bind(settingsId, currentUser.id, fee).run();
    }

    await createActivityLog('settings', 'Consultation Fee', 'Consultation fee updated successfully.');

    return NextResponse.json({ success: true, consultationFee: fee });
  } catch (err) {
    console.error('Failed to update settings:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
