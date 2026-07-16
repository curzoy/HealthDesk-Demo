import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { uploadFile, deleteFile } from '@/lib/r2';

export async function POST(request, { params }) {
  const db = await getDB();
  const { id, action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // POST /api/patients/:id/upload-photos
    if (action === 'upload-photos') {
      const formData = await request.formData();
      const file = formData.get('photo');
      if (!file) {
        return NextResponse.json({ message: 'No file uploaded' }, { status: 400 });
      }

      const buffer = await file.arrayBuffer();
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const extension = file.name.substring(file.name.lastIndexOf('.'));
      const filename = `${uniqueSuffix}-${id}${extension}`;

      const filePath = await uploadFile('patient', filename, buffer, file.type);

      // Append to patient photos array
      const patient = await db.prepare('SELECT photos FROM patients WHERE id = ?').bind(id).first();
      if (!patient) {
        return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
      }

      const photos = JSON.parse(patient.photos || '[]');
      photos.push(filePath);
      await db.prepare('UPDATE patients SET photos = ? WHERE id = ?').bind(JSON.stringify(photos), id).run();

      return NextResponse.json({ photoPath: filePath, filePath });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Patient action error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const db = await getDB();
  const { id, action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // DELETE /api/patients/:id/remove-photo
    if (action === 'remove-photo') {
      const { path: photoPath } = await request.json();
      if (!photoPath) {
        return NextResponse.json({ message: 'Photo path is required' }, { status: 400 });
      }

      const patient = await db.prepare('SELECT photos FROM patients WHERE id = ?').bind(id).first();
      if (!patient) {
        return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
      }

      let photoRemoved = false;

      // Remove from patient photos
      let photos = JSON.parse(patient.photos || '[]');
      if (photos.includes(photoPath)) {
        photos = photos.filter(p => p !== photoPath);
        await db.prepare('UPDATE patients SET photos = ? WHERE id = ?').bind(JSON.stringify(photos), id).run();
        photoRemoved = true;
      }

      // Remove from all appointments' investigation images for this patient
      const apptRows = await db.prepare('SELECT id, investigation_images FROM appointments WHERE patient_id = ?').bind(id).all();
      for (const appt of apptRows.results) {
        let apptImages = JSON.parse(appt.investigation_images || '[]');
        if (apptImages.includes(photoPath)) {
          apptImages = apptImages.filter(img => img !== photoPath);
          await db.prepare('UPDATE appointments SET investigation_images = ? WHERE id = ?').bind(JSON.stringify(apptImages), appt.id).run();
          photoRemoved = true;
        }
      }

      if (!photoRemoved) {
        return NextResponse.json({ message: 'Photo not found in patient or appointments' }, { status: 404 });
      }

      // Delete from physical storage
      await deleteFile(photoPath);

      return NextResponse.json({ message: 'Photo removed successfully' });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Patient action error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
