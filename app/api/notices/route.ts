import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifySession } from '@/lib/auth';

export async function GET() {
  try {
    const notices = db.prepare('SELECT * FROM notices ORDER BY pinned DESC, created_at DESC').all();
    return NextResponse.json({ success: true, data: notices });
  } catch (error) {
    console.error('Error fetching notices:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch notices' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, content, category = 'General', pinned = 0 } = body;

    if (!title || !content) {
      return NextResponse.json({ success: false, error: 'Title and content are required' }, { status: 400 });
    }

    const stmt = db.prepare(`
      INSERT INTO notices (title, content, category, pinned, created_at, updated_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `);

    const result = stmt.run(title, content, category, pinned ? 1 : 0);
    const newNotice = db.prepare('SELECT * FROM notices WHERE id = ?').get(result.lastInsertRowid);

    return NextResponse.json({ success: true, message: 'Notice created successfully!', data: newNotice });
  } catch (error) {
    console.error('Error creating notice:', error);
    return NextResponse.json({ success: false, error: 'Failed to create notice' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, title, content, category, pinned } = body;

    if (!id || !title || !content) {
      return NextResponse.json({ success: false, error: 'Notice ID, title, and content are required' }, { status: 400 });
    }

    const stmt = db.prepare(`
      UPDATE notices
      SET title = ?, content = ?, category = ?, pinned = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(title, content, category || 'General', pinned ? 1 : 0, id);
    const updated = db.prepare('SELECT * FROM notices WHERE id = ?').get(id);

    return NextResponse.json({ success: true, message: 'Notice updated successfully!', data: updated });
  } catch (error) {
    console.error('Error updating notice:', error);
    return NextResponse.json({ success: false, error: 'Failed to update notice' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Notice ID required' }, { status: 400 });
    }

    db.prepare('DELETE FROM notices WHERE id = ?').run(id);

    return NextResponse.json({ success: true, message: 'Notice deleted successfully' });
  } catch (error) {
    console.error('Error deleting notice:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete notice' }, { status: 500 });
  }
}
