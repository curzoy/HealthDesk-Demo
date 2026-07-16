import { getRequestContext } from '@cloudflare/next-on-pages';

// Helper to determine if we are running in Cloudflare environment
function getR2Bucket() {
  try {
    const context = getRequestContext();
    if (context && context.env && context.env.MY_BUCKET) {
      return context.env.MY_BUCKET;
    }
  } catch (e) {
    // Ignore, not in cloudflare pages environment
  }
  return null;
}

/**
 * Uploads a file buffer to storage.
 * @param {string} type - 'profile' or 'patient'
 * @param {string} filename - target name of the file
 * @param {Buffer | ArrayBuffer} buffer - file content
 * @param {string} contentType - mime type (e.g. image/png)
 * @returns {Promise<string>} - the path of the file (e.g., /uploads/photos/filename)
 */
export async function uploadFile(type, filename, buffer, contentType) {
  const uploadDirName = type === 'profile' ? 'profile_photos' : 'photos';
  const fileKey = `uploads/${uploadDirName}/${filename}`;
  const relativePath = `/${fileKey}`;

  if (process.env.NEXT_RUNTIME === 'edge') {
    const bucket = getR2Bucket();
    if (bucket) {
      await bucket.put(fileKey, buffer, {
        httpMetadata: { contentType },
      });
      return relativePath;
    }
    throw new Error('R2 Bucket not available on Edge');
  } else {
    // Local development filesystem fallback
    const fs = require('fs/promises');
    const path = require('path');
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', uploadDirName);
    await fs.mkdir(uploadDir, { recursive: true });
    const fullPath = path.join(uploadDir, filename);

    const fileData = buffer instanceof ArrayBuffer ? Buffer.from(buffer) : buffer;
    await fs.writeFile(fullPath, fileData);

    return relativePath;
  }
}

/**
 * Deletes a file from storage.
 * @param {string} relativePath - path of the file (e.g., /uploads/photos/filename)
 */
export async function deleteFile(relativePath) {
  if (!relativePath) return;

  // Clean path format (ensure no leading slash for R2 key)
  const fileKey = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;

  if (process.env.NEXT_RUNTIME === 'edge') {
    const bucket = getR2Bucket();
    if (bucket) {
      await bucket.delete(fileKey);
      return;
    }
  } else {
    // Local development filesystem fallback
    const fs = require('fs/promises');
    const path = require('path');
    try {
      const fullPath = path.join(process.cwd(), 'public', fileKey);
      await fs.unlink(fullPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.error(`Failed to delete local file: ${relativePath}`, error);
      }
    }
  }
}

/**
 * Retrieves a file from R2 bucket in production.
 * @param {string} relativePath - path of the file
 * @returns {Promise<{ body: ReadableStream, contentType: string } | null>}
 */
export async function getR2File(relativePath) {
  const fileKey = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const bucket = getR2Bucket();
  if (bucket) {
    const obj = await bucket.get(fileKey);
    if (!obj) return null;
    return {
      body: obj.body,
      contentType: obj.httpMetadata?.contentType || 'application/octet-stream',
    };
  }
  return null;
}
