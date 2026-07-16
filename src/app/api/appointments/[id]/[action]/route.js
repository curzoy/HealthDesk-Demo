import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { uploadFile } from '@/lib/r2';

export async function POST(request, { params }) {
  const db = await getDB();
  const { id, action } = await params;

  try {
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // POST /api/appointments/:id/upload-photo
    if (action === 'upload-photo') {
      const formData = await request.formData();
      const file = formData.get('photo');
      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }

      const buffer = await file.arrayBuffer();
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const extension = file.name.substring(file.name.lastIndexOf('.'));
      const filename = `${uniqueSuffix}-${id}${extension}`;

      const filePath = await uploadFile('patient', filename, buffer, file.type);

      const appt = await db.prepare('SELECT * FROM appointments WHERE id = ?').bind(id).first();
      if (!appt) {
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
      }

      // Append image to investigation images list
      const images = JSON.parse(appt.investigation_images || '[]');
      images.unshift(filePath);

      await db.prepare('UPDATE appointments SET investigation_images = ? WHERE id = ?').bind(JSON.stringify(images), id).run();

      return NextResponse.json({ message: 'Photo uploaded successfully', file: filePath });
    }

    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  } catch (err) {
    console.error('Appointment action error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
