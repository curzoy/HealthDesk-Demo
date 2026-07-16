import { NextResponse } from 'next/server';
import { getR2File } from '@/lib/r2';
import fs from 'fs/promises';
import path from 'path';

export async function GET(request, { params }) {
  const { type, filename } = await params;
  const relativePath = `/uploads/${type}/${filename}`;

  try {
    // 1. Try to read from Cloudflare R2 bucket (production environment)
    const file = await getR2File(relativePath);
    if (file) {
      return new Response(file.body, {
        headers: {
          'Content-Type': file.contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // 2. Local fallback if not in Cloudflare Pages
    const localPath = path.join(process.cwd(), 'public', 'uploads', type, filename);
    try {
      const data = await fs.readFile(localPath);
      // Determine content type based on extension
      const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
      let contentType = 'application/octet-stream';
      if (['.jpg', '.jpeg'].includes(ext)) contentType = 'image/jpeg';
      else if (ext === '.png') contentType = 'image/png';
      else if (ext === '.gif') contentType = 'image/gif';
      else if (ext === '.svg') contentType = 'image/svg+xml';
      else if (ext === '.webp') contentType = 'image/webp';
      else if (ext === '.pdf') contentType = 'application/pdf';

      return new Response(data, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    } catch (e) {
      return new Response('File not found', { status: 404 });
    }
  } catch (err) {
    console.error('File serving error:', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
