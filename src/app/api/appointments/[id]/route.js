import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { createActivityLog } from '@/lib/activity';

function mapAppointment(row, patientRow) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    patient: patientRow ? {
      id: patientRow.id,
      _id: patientRow.id,
      name: patientRow.name,
      phone: patientRow.phone,
      gender: patientRow.gender,
      birthDate: patientRow.birth_date,
      field: patientRow.field,
      bloodType: patientRow.blood_type,
      smoking: patientRow.smoking === 1,
      address: patientRow.address,
    } : row.patient_id,
    patient_id: row.patient_id,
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

// GET /api/appointments/:id
export async function GET(request, { params }) {
  const db = await getDB();
  const { id } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const row = await db.prepare('SELECT * FROM appointments WHERE id = ?').bind(id).first();
    if (!row) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const patientRow = await db.prepare('SELECT * FROM patients WHERE id = ?').bind(row.patient_id).first();
    const appt = mapAppointment(row, patientRow);

    return NextResponse.json(appt);
  } catch (err) {
    console.error('Failed to get appointment:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/appointments/:id
export async function DELETE(request, { params }) {
  const db = await getDB();
  const { id } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 });
    }

    const existing = await db.prepare('SELECT * FROM appointments WHERE id = ?').bind(id).first();
    if (!existing) {
      return NextResponse.json({ message: 'Appointment not found' }, { status: 404 });
    }

    await db.prepare('DELETE FROM appointments WHERE id = ?').bind(id).run();

    return NextResponse.json({ message: 'Appointment deleted successfully' });
  } catch (err) {
    console.error('Failed to delete appointment:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/appointments/:patientId (Create Appointment for Patient)
export async function POST(request, { params }) {
  const db = await getDB();
  const { id: patientId } = await params; // Here "id" is the patientId in url

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const doctorId = await getDoctorId(currentUser, db);
    if (!doctorId) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 403 });
    }

    // Get doctor consultation fee settings
    let settings = await db.prepare('SELECT consultation_fee FROM settings WHERE doctor_id = ?').bind(doctorId).first();
    const consultationFee = settings?.consultation_fee ?? 15000.0;

    const body = await request.json();
    const currentStage = body.currentStage || 'vital';
    const apptId = `appt-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const dateStr = body.date ? new Date(body.date).toISOString() : new Date().toISOString();
    const nowStr = new Date().toISOString();

    // Setup stage data fields
    let height = null, weight = null, bp = null, pulse = null, temp = null, oxygen = null;
    let complain = null, illness = null, physical = null, pmh = null, psh = null, dh = null, family = null, social = null;
    let labTests = '[]', notes = '', images = '[]';
    let diagnosis = null, medications = '[]';

    // Map fields depending on step
    if (currentStage === 'vital') {
      const v = body.vital || {};
      height = Number(v.height || body.Height || 0);
      weight = Number(v.weight || body.Weight || 0);
      temp = Number(v.temperature || body.Temperature || 0);
      pulse = Number(v.pulse || body['Heart rate'] || 0);
      bp = v.bloodPressure || body['Blood Pressure'] || '';
      oxygen = Number(v.oxygenRate || body['Oxygen rate'] || 0);
    } else if (currentStage === 'medicalHistory') {
      const h = body.medicalHistory || {};
      complain = h.chiefComplain || body['Chief Complain'] || '';
      illness = h.historyOfPresentIllness || body['History of Present Illness'] || '';
      physical = h.physicalExamination || body['Physical Examination'] || '';
      pmh = h.pmh || body.PMH || '';
      psh = h.psh || body.PSH || '';
      dh = h.dh || body.DH || '';
      family = h.familyHistory || body['Family History'] || '';
      social = h.socialHistory || body['Social History'] || '';
    } else if (currentStage === 'investigation') {
      const inv = body.investigation || {};
      labTests = JSON.stringify(inv.labTests || body.labTests || []);
      notes = inv.notes || body.notes || '';
      images = JSON.stringify(inv.images || body.images || []);
    } else if (currentStage === 'diagnosisTreatment') {
      const dt = body.diagnosisTreatment || {};
      diagnosis = dt.diagnosis || body.Diagnosis || '';
      medications = JSON.stringify(dt.medications || body.medications || []);
    }

    await db.prepare(`
      INSERT INTO appointments (
        id, patient_id, date, current_stage, consultation_fee,
        vital_height, vital_weight, vital_blood_pressure, vital_pulse, vital_temperature, vital_oxygen_rate,
        history_chief_complain, history_present_illness, history_physical_examination, history_pmh, history_psh, history_dh, history_family_history, history_social_history,
        investigation_lab_tests, investigation_notes, investigation_images,
        diagnosis_treatment_diagnosis, diagnosis_treatment_medications,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?
      )
    `).bind(
      apptId, patientId, dateStr, currentStage, consultationFee,
      height, weight, bp, pulse, temp, oxygen,
      complain, illness, physical, pmh, psh, dh, family, social,
      labTests, notes, images,
      diagnosis, medications,
      nowStr, nowStr
    ).run();

    const createdRow = await db.prepare('SELECT * FROM appointments WHERE id = ?').bind(apptId).first();
    await createActivityLog('appointment', patientId, 'Appointment created.');

    // Respond with a structure compatible with what saveFormData expects
    return NextResponse.json({ ...createdRow, _id: apptId }, { status: 201 });
  } catch (err) {
    console.error('Failed to create appointment:', err);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

// PUT /api/appointments/:id (Update Appointment Step)
export async function PUT(request, { params }) {
  const db = await getDB();
  const { id } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await db.prepare('SELECT * FROM appointments WHERE id = ?').bind(id).first();
    if (!existing) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    const body = await request.json();
    const currentStage = body.currentStage || 'vital';
    const nowStr = new Date().toISOString();

    if (currentStage === 'vital') {
      const v = body.vital || {};
      const height = Number(v.height || body.Height || 0);
      const weight = Number(v.weight || body.Weight || 0);
      const temp = Number(v.temperature || body.Temperature || 0);
      const pulse = Number(v.pulse || body['Heart rate'] || 0);
      const bp = v.bloodPressure || body['Blood Pressure'] || '';
      const oxygen = Number(v.oxygenRate || body['Oxygen rate'] || 0);

      await db.prepare(`
        UPDATE appointments SET 
          current_stage = ?,
          vital_height = ?, vital_weight = ?, vital_blood_pressure = ?, vital_pulse = ?, vital_temperature = ?, vital_oxygen_rate = ?,
          updated_at = ?
        WHERE id = ?
      `).bind(currentStage, height, weight, bp, pulse, temp, oxygen, nowStr, id).run();
    } else if (currentStage === 'medicalHistory') {
      const h = body.medicalHistory || {};
      const complain = h.chiefComplain || body['Chief Complain'] || body['Cheif Complain'] || '';
      const illness = h.historyOfPresentIllness || body['History of Present Illness'] || '';
      const physical = h.physicalExamination || body['Physical Examination'] || '';
      const pmh = h.pmh || body.PMH || '';
      const psh = h.psh || body.PSH || '';
      const dh = h.dh || body.DH || '';
      const family = h.familyHistory || body['Family History'] || '';
      const social = h.socialHistory || body['Social History'] || '';

      await db.prepare(`
        UPDATE appointments SET 
          current_stage = ?,
          history_chief_complain = ?, history_present_illness = ?, history_physical_examination = ?, history_pmh = ?, history_psh = ?, history_dh = ?, history_family_history = ?, history_social_history = ?,
          updated_at = ?
        WHERE id = ?
      `).bind(currentStage, complain, illness, physical, pmh, psh, dh, family, social, nowStr, id).run();
    } else if (currentStage === 'investigation') {
      const inv = body.investigation || {};
      const labTests = JSON.stringify(inv.labTests || body.labTests || []);
      const notes = inv.notes || body.notes || '';
      const images = JSON.stringify(inv.images || body.images || []);

      await db.prepare(`
        UPDATE appointments SET 
          current_stage = ?,
          investigation_lab_tests = ?, investigation_notes = ?, investigation_images = ?,
          updated_at = ?
        WHERE id = ?
      `).bind(currentStage, labTests, notes, images, nowStr, id).run();
    } else if (currentStage === 'diagnosisTreatment') {
      const dt = body.diagnosisTreatment || {};
      const diagnosis = dt.diagnosis || body.Diagnosis || '';
      const medications = JSON.stringify(dt.medications || body.medications || []);

      await db.prepare(`
        UPDATE appointments SET 
          current_stage = ?,
          diagnosis_treatment_diagnosis = ?, diagnosis_treatment_medications = ?,
          updated_at = ?
        WHERE id = ?
      `).bind(currentStage, diagnosis, medications, nowStr, id).run();
    }

    const updatedRow = await db.prepare('SELECT * FROM appointments WHERE id = ?').bind(id).first();
    await createActivityLog('appointment', existing.patient_id, `Appointment moved to step ${currentStage}.`);

    return NextResponse.json({ ...updatedRow, _id: id });
  } catch (err) {
    console.error('Failed to update appointment:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
