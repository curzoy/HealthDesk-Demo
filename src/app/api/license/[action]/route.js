import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Only doctors can check license status' }, { status: 403 });
    }

    // GET /api/license/status
    if (action === 'status') {
      const doctor = await db.prepare('SELECT license_expires_at FROM doctors WHERE id = ?').bind(currentUser.id).first();
      if (!doctor) {
        return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
      }

      const expiresAt = doctor.license_expires_at ? new Date(doctor.license_expires_at) : null;
      const active = expiresAt && expiresAt > new Date();

      return NextResponse.json({
        active: !!active,
        expiresAt: expiresAt ? expiresAt.toISOString() : null,
      });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('License check error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
