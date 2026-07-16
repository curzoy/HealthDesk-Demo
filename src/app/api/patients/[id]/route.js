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

export async function GET(request, { params }) {
  const db = await getDB();
  const { id } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const row = await db.prepare('SELECT * FROM patients WHERE id = ?').bind(id).first();
    if (!row) {
      return NextResponse.json({ message: 'Patient not found' }, { status: 404 });
    }

    const patient = mapPatient(row);

    // Fetch and populate appointments
    const apptRows = await db.prepare('SELECT * FROM appointments WHERE patient_id = ? ORDER BY date DESC').bind(id).all();
    patient.appointments = apptRows.results.map(mapAppointment);

    return NextResponse.json(patient);
  } catch (err) {
    console.error('Failed to get patient:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const db = await getDB();
  const { id } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 });
    }

    const existing = await db.prepare('SELECT * FROM patients WHERE id = ?').bind(id).first();
    if (!existing) {
      return NextResponse.json({ message: 'Patient not found' }, { status: 404 });
    }

    // Delete patient (cascade deletes appointments in SQLite since foreign key references have ON DELETE CASCADE)
    await db.prepare('DELETE FROM patients WHERE id = ?').bind(id).run();

    return NextResponse.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    console.error('Failed to delete patient:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
