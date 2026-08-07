import { NextResponse } from 'next/server';
import db, { initDb } from '@/lib/db';
import { verifySession } from '@/lib/auth';

export async function GET() {
  initDb();
  try {
    let media = db.prepare('SELECT * FROM media ORDER BY id DESC LIMIT 1').get() as any;
    
    if (!media) {
      media = {
        title: 'Daily Fajr Salah — Harold Hill Musallah',
        video_url: '',
        description: 'Upload a Fajr recording from the Admin Portal.',
        is_uploaded_file: 0
      };
    }

    return NextResponse.json({ success: true, data: media });
  } catch (error) {
    console.error('Error fetching media link:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch media data' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
  }

  try {
    initDb();
    const body = await request.json();
    const { title, video_url, description, is_uploaded_file } = body;

    if (!title || !video_url) {
      return NextResponse.json({ success: false, error: 'Title and video URL are required' }, { status: 400 });
    }

    // Auto-convert shareable video links to embeddable/direct URLs
    let formattedUrl = video_url.trim();
    if (!is_uploaded_file) {
      if (formattedUrl.includes('youtube.com/watch?v=')) {
        const videoId = formattedUrl.split('v=')[1]?.split('&')[0];
        if (videoId) formattedUrl = `https://www.youtube.com/embed/${videoId}`;
      } else if (formattedUrl.includes('youtu.be/')) {
        const videoId = formattedUrl.split('youtu.be/')[1]?.split('?')[0];
        if (videoId) formattedUrl = `https://www.youtube.com/embed/${videoId}`;
      } else if (formattedUrl.includes('drive.google.com/file/d/')) {
        const fileId = formattedUrl.split('/file/d/')[1]?.split('/')[0];
        if (fileId) formattedUrl = `https://drive.google.com/file/d/${fileId}/preview`;
      } else if (formattedUrl.includes('dropbox.com')) {
        formattedUrl = formattedUrl.replace('dl=0', 'raw=1');
      }
    }

    const count = (db.prepare('SELECT COUNT(*) as c FROM media').get() as { c: number }).c;

    if (count === 0) {
      db.prepare(`
        INSERT INTO media (title, video_url, description, is_uploaded_file, updated_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).run(title, formattedUrl, description || '', is_uploaded_file ? 1 : 0);
    } else {
      db.prepare(`
        UPDATE media
        SET title = ?, video_url = ?, description = ?, is_uploaded_file = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = (SELECT id FROM media ORDER BY id DESC LIMIT 1)
      `).run(title, formattedUrl, description || '', is_uploaded_file ? 1 : 0);
    }

    const updated = db.prepare('SELECT * FROM media ORDER BY id DESC LIMIT 1').get();

    return NextResponse.json({
      success: true,
      message: 'Fajr media updated successfully in database!',
      data: updated
    });
  } catch (error) {
    console.error('Error updating media URL:', error);
    return NextResponse.json({ success: false, error: 'Failed to update media data' }, { status: 500 });
  }
}
