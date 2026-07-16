import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

function mapPatient(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    name: row.name,
    phone: row.phone,
    gender: row.gender,
    birthDate: row.birth_date,
    field: row.field,
    bloodType: row.blood_type,
    smoking: row.smoking === 1,
    address: row.address,
    photos: JSON.parse(row.photos || '[]'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    appointments: []
  };
}

function mapAppointment(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    patient: row.patient_id,
    date: row.date,
    currentStage: row.current_stage,
    consultationFee: row.consultation_fee,
    vital: {
      height: row.vital_height,
      weight: row.vital_weight,
      bloodPressure: row.vital_blood_pressure,
      pulse: row.vital_pulse,
      temperature: row.vital_temperature,
      oxygenRate: row.vital_oxygen_rate
    },
    medicalHistory: {
      chiefComplain: row.history_chief_complain,
      historyOfPresentIllness: row.history_present_illness,
      physicalExamination: row.history_physical_examination,
      pmh: row.history_pmh,
      psh: row.history_psh,
      dh: row.history_dh,
      familyHistory: row.history_family_history,
      socialHistory: row.history_social_history
    },
    investigation: {
      labTests: JSON.parse(row.investigation_lab_tests || '[]'),
      notes: row.investigation_notes,
      images: JSON.parse(row.investigation_images || '[]')
    },
    diagnosisTreatment: {
      diagnosis: row.diagnosis_treatment_diagnosis,
      medications: JSON.parse(row.diagnosis_treatment_medications || '[]')
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function getDoctorId(currentUser, db) {
  if (currentUser.role === 'doctor') {
    return currentUser.id;
  } else if (currentUser.role === 'nurse') {
    const nurse = await db.prepare('SELECT doctor_id FROM nurses WHERE id = ?').bind(currentUser.id).first();
    return nurse?.doctor_id || null;
  }
  return null;
}

export async function GET(request) {
  const db = await getDB();

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const doctorId = await getDoctorId(currentUser, db);
    if (!doctorId) {
      return NextResponse.json({ error: 'Doctor not found for this user' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || '';
    const offset = (page - 1) * limit;

    let patients = [];
    let total = 0;

    if (search.trim()) {
      const searchPattern = `%${search}%`;
      const countRow = await db.prepare(`
        SELECT COUNT(*) as count FROM patients 
        WHERE doctor_id = ? AND (name LIKE ? OR phone LIKE ?)
      `).bind(doctorId, searchPattern, searchPattern).first();
      total = countRow?.count || 0;

      const rows = await db.prepare(`
        SELECT * FROM patients 
        WHERE doctor_id = ? AND (name LIKE ? OR phone LIKE ?)
        ORDER BY created_at DESC LIMIT ? OFFSET ?
      `).bind(doctorId, searchPattern, searchPattern, limit, offset).all();
      patients = rows.results.map(mapPatient);
    } else {
      const countRow = await db.prepare(`
        SELECT COUNT(*) as count FROM patients WHERE doctor_id = ?
      `).bind(doctorId).first();
      total = countRow?.count || 0;

      const rows = await db.prepare(`
        SELECT * FROM patients 
        WHERE doctor_id = ?
        ORDER BY created_at DESC LIMIT ? OFFSET ?
      `).bind(doctorId, limit, offset).all();
      patients = rows.results.map(mapPatient);
    }

    // Populate appointments for each patient
    for (let p of patients) {
      const apptRows = await db.prepare('SELECT * FROM appointments WHERE patient_id = ? ORDER BY date DESC').bind(p.id).all();
      p.appointments = apptRows.results.map(mapAppointment);
    }

    return NextResponse.json({
      data: patients,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (err) {
    console.error('Failed to get patients:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const db = await getDB();

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const doctorId = await getDoctorId(currentUser, db);
    if (!doctorId) {
      return NextResponse.json({ error: 'Doctor not found for this user' }, { status: 403 });
    }

    const body = await request.json();
    const patientId = `pat-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const nowStr = new Date().toISOString();

    await db.prepare(`
      INSERT INTO patients (id, doctor_id, name, phone, gender, birth_date, field, blood_type, smoking, address, photos, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?)
    `).bind(
      patientId,
      doctorId,
      body.name,
      body.phone,
      body.gender,
      body.birthDate,
      body.field,
      body.bloodType,
      body.smoking ? 1 : 0,
      body.address,
      nowStr,
      nowStr
    ).run();

    const newPatient = await db.prepare('SELECT * FROM patients WHERE id = ?').bind(patientId).first();

    return NextResponse.json(mapPatient(newPatient), { status: 201 });
  } catch (err) {
    console.error('Failed to create patient:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
