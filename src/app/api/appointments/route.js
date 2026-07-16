import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

const stageMap = {
  vital: 0,
  medicalHistory: 1,
  investigation: 2,
  diagnosisTreatment: 3,
};

export async function GET(request) {
  const db = await getDB();

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || '';
    const patientId = searchParams.get('patientId') || null;
    const offset = (page - 1) * limit;

    let total = 0;
    let appointmentRows = [];

    if (patientId) {
      // Filter by patient ID directly
      const countRow = await db.prepare('SELECT COUNT(*) as count FROM appointments WHERE patient_id = ?').bind(patientId).first();
      total = countRow?.count || 0;

      const rows = await db.prepare(`
        SELECT * FROM appointments 
        WHERE patient_id = ? 
        ORDER BY created_at DESC LIMIT ? OFFSET ?
      `).bind(patientId, limit, offset).all();
      appointmentRows = rows.results;
    } else if (search.trim()) {
      // Search patient names or phones
      const searchPattern = `%${search}%`;
      const patients = await db.prepare('SELECT id FROM patients WHERE name LIKE ? OR phone LIKE ?').bind(searchPattern, searchPattern).all();
      const patientIds = (patients.results || []).map(p => p.id);

      if (patientIds.length === 0) {
        return NextResponse.json({
          data: [],
          pagination: { total: 0, page, pages: 0, limit }
        });
      }

      // Generate sql placeholders for IN (?)
      const placeholders = patientIds.map(() => '?').join(',');
      const countRow = await db.prepare(`SELECT COUNT(*) as count FROM appointments WHERE patient_id IN (${placeholders})`).bind(...patientIds).first();
      total = countRow?.count || 0;

      const rows = await db.prepare(`
        SELECT * FROM appointments 
        WHERE patient_id IN (${placeholders}) 
        ORDER BY created_at DESC LIMIT ? OFFSET ?
      `).bind(...patientIds, limit, offset).all();
      appointmentRows = rows.results;
    } else {
      // All appointments
      const countRow = await db.prepare('SELECT COUNT(*) as count FROM appointments').first();
      total = countRow?.count || 0;

      const rows = await db.prepare(`
        SELECT * FROM appointments 
        ORDER BY created_at DESC LIMIT ? OFFSET ?
      `).bind(limit, offset).all();
      appointmentRows = rows.results;
    }

    const data = [];
    for (const appt of appointmentRows) {
      // Fetch patient details
      const patient = await db.prepare('SELECT * FROM patients WHERE id = ?').bind(appt.patient_id).first();
      let doctorName = 'Unknown Doctor';

      if (patient) {
        const doctor = await db.prepare('SELECT username FROM doctors WHERE id = ?').bind(patient.doctor_id).first();
        if (doctor) {
          doctorName = doctor.username;
        }
      }

      const date = new Date(appt.created_at || appt.date);
      data.push({
        id: appt.id,
        patient: patient?.name || 'Unknown Patient',
        date: date.toISOString().split('T')[0],
        time: date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        doctor: doctorName,
        step: stageMap[appt.current_stage] || 0,
        patientDetails: {
          avatar: null, // Custom avatars are not implemented
          phone: patient?.phone || '',
        },
      });
    }

    return NextResponse.json({
      data,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (err) {
    console.error('Failed to get appointments:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
