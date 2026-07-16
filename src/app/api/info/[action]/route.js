import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

async function getDoctorId(currentUser, db) {
  if (currentUser.role === 'doctor') {
    return currentUser.id;
  } else if (currentUser.role === 'nurse') {
    const nurse = await db.prepare('SELECT doctor_id FROM nurses WHERE id = ?').bind(currentUser.id).first();
    return nurse?.doctor_id || null;
  }
  return null;
}

export async function GET(request, { params }) {
  const db = await getDB();
  const { action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const doctorId = await getDoctorId(currentUser, db);
    if (!doctorId) {
      return NextResponse.json({ error: 'Doctor not found for this user' }, { status: 403 });
    }

    // GET /api/info/dashboard
    if (action === 'dashboard') {
      const today = new Date();
      
      const startOfDay = new Date(today);
      startOfDay.setHours(0, 0, 0, 0);
      const startOfDayStr = startOfDay.toISOString();

      const endOfDay = new Date(today);
      endOfDay.setHours(23, 59, 59, 999);
      const endOfDayStr = endOfDay.toISOString();

      // Execute all counts/sums
      const totalPatientsRow = await db.prepare('SELECT COUNT(*) as count FROM patients WHERE doctor_id = ?').bind(doctorId).first();
      const todaysPatientsRow = await db.prepare('SELECT COUNT(*) as count FROM patients WHERE doctor_id = ? AND created_at BETWEEN ? AND ?')
        .bind(doctorId, startOfDayStr, endOfDayStr).first();

      const totalAppointmentsRow = await db.prepare(`
        SELECT COUNT(*) as count FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE p.doctor_id = ?
      `).bind(doctorId).first();

      const todaysAppointmentsRow = await db.prepare(`
        SELECT COUNT(*) as count FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE p.doctor_id = ? AND a.created_at BETWEEN ? AND ?
      `).bind(doctorId, startOfDayStr, endOfDayStr).first();

      const totalIncomeRow = await db.prepare(`
        SELECT SUM(a.consultation_fee) as sum FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE p.doctor_id = ?
      `).bind(doctorId).first();

      const todaysIncomeRow = await db.prepare(`
        SELECT SUM(a.consultation_fee) as sum FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE p.doctor_id = ? AND a.created_at BETWEEN ? AND ?
      `).bind(doctorId, startOfDayStr, endOfDayStr).first();

      return NextResponse.json({
        totalPatients: totalPatientsRow?.count || 0,
        totalAppointments: totalAppointmentsRow?.count || 0,
        totalIncome: totalIncomeRow?.sum || 0.0,
        todaysPatients: todaysPatientsRow?.count || 0,
        todaysAppointments: todaysAppointmentsRow?.count || 0,
        todaysIncome: todaysIncomeRow?.sum || 0.0,
      });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Info/Dashboard error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
