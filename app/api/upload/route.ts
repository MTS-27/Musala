import { NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth';
import path from 'path';
import fs from 'fs';

export const maxDuration = 60; // Allow up to 60s for large uploads

export async function POST(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No video file provided' }, { status: 400 });
    }

    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v'];
    const allowedExtensions = ['.mp4', '.webm', '.mov', '.m4v'];
    const fileExt = path.extname(file.name).toLowerCase();

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExt)) {
      return NextResponse.json({ success: false, error: 'File must be an MP4, WebM, or MOV video file' }, { status: 400 });
    }

    // Max file size 500MB
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ success: false, error: 'File too large. Maximum size is 500MB.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Use public/uploads for local dev, /tmp/uploads on Vercel
    const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NEXT_PUBLIC_VERCEL_ENV);
    const targetDir = isVercel ? '/tmp/uploads' : path.join(process.cwd(), 'public', 'uploads');

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const safeFileName = `fajr_recording_${Date.now()}${fileExt}`;
    const filePath = path.join(targetDir, safeFileName);

    fs.writeFileSync(filePath, buffer);

    // On Vercel serve via API route, on local dev serve via public/uploads
    const publicUrl = isVercel
      ? `/api/uploads/${safeFileName}`
      : `/uploads/${safeFileName}`;

    return NextResponse.json({
      success: true,
      message: 'Video uploaded successfully!',
      url: publicUrl,
      fileName: safeFileName,
      size: file.size
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    return NextResponse.json({ success: false, error: error?.message || 'Failed to upload video file' }, { status: 500 });
  }
}
