import { NextResponse } from 'next/server';
import db, { initDb } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    initDb();
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    let isValid = false;

    // 1. Try DB Admin check
    try {
      const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(cleanEmail) as any;
      if (admin && admin.password_hash) {
        isValid = bcrypt.compareSync(cleanPassword, admin.password_hash);
      }
    } catch (e) {
      console.warn('DB admin check fallback:', e);
    }

    // 2. Default Fallback Admin Check for Vercel Serverless environment
    if (!isValid) {
      if (cleanEmail === 'admin@musalla.local' && cleanPassword === 'AdminPass123!') {
        isValid = true;
      }
    }

    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid admin email or password' }, { status: 401 });
    }

    await createSession(cleanEmail);

    return NextResponse.json({
      success: true,
      message: 'Admin login successful',
      user: { email: cleanEmail }
    });
  } catch (error: any) {
    console.error('Login route error:', error);
    return NextResponse.json({
      success: false,
      error: error?.message || 'An error occurred during authentication'
    }, { status: 500 });
  }
}
