import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

// Handle read-only serverless filesystem when deployed on Vercel platform
const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NEXT_PUBLIC_VERCEL_ENV);
const dbDir = isVercel ? '/tmp' : process.cwd();
const dbPath = path.join(dbDir, 'musalla.db');

let db: Database.Database;

try {
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
} catch (e) {
  db = new Database(dbPath);
}

let isInitialized = false;

export function initDb() {
  if (isInitialized) return;

  // 1. Prayer Times table
  db.exec(`
    CREATE TABLE IF NOT EXISTS prayer_times (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT UNIQUE NOT NULL,
      fajr TEXT NOT NULL,
      dhuhr TEXT NOT NULL,
      asr TEXT NOT NULL,
      maghrib TEXT NOT NULL,
      isha TEXT NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 2. Notices table
  db.exec(`
    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      pinned INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 3. Media section table
  db.exec(`
    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      video_url TEXT NOT NULL,
      description TEXT,
      is_uploaded_file INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 4. Admins table
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Run migration to add is_uploaded_file column if it doesn't exist
  try {
    db.exec(`ALTER TABLE media ADD COLUMN is_uploaded_file INTEGER DEFAULT 0`);
  } catch (e) {
    // Column already exists — ignore
  }

  seedDefaultData();
  isInitialized = true;
}

function seedDefaultData() {
  // 1. Seed Admin
  const adminCount = db.prepare('SELECT COUNT(*) as count FROM admins').get() as { count: number };
  if (adminCount.count === 0) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('AdminPass123!', salt);
    db.prepare('INSERT OR IGNORE INTO admins (email, password_hash) VALUES (?, ?)').run('admin@musalla.local', hash);
  }

  // 2. Seed Prayer Times with REAL Harold Hill Musallah times (from 27th July onwards)
  // Fajr 4:30, Zuhr 1:30, Asr 7:00, Maghrib is start time (dynamic), Isha 10:15
  const prayerCount = db.prepare('SELECT COUNT(*) as count FROM prayer_times').get() as { count: number };
  if (prayerCount.count === 0) {
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO prayer_times (date, fajr, dhuhr, asr, maghrib, isha)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const baseDate = new Date();
    for (let i = 0; i < 60; i++) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + i);
      const dateKey = d.toISOString().split('T')[0];
      // Real Musallah timings — Maghrib is at start time (varies daily with sunset)
      insertStmt.run(dateKey, '04:30', '13:30', '19:00', '20:30', '22:15');
    }
  }

  // 3. Seed Notices with real Musallah content
  const noticeCount = db.prepare('SELECT COUNT(*) as count FROM notices').get() as { count: number };
  if (noticeCount.count === 0) {
    const insertNotice = db.prepare(`
      INSERT INTO notices (title, content, category, pinned)
      VALUES (?, ?, ?, ?)
    `);

    insertNotice.run(
      '🕌 Assalamu Alaikum — Welcome to Harold Hill Musallah',
      'Assalamu Alaikum wa Rahmatullahi wa Barakatuh!\n\nAll brothers are requested to pray in congregation In Sha Allah.\n\nWe pray that Allah blesses this Musallah and accepts our salah. Please maintain cleanliness and respect in the prayer space at all times.',
      'Announcement',
      1
    );

    insertNotice.run(
      '💰 Please Contribute Towards Rent & Running Costs',
      'Assalamu Alaikum brothers and sisters,\n\nWe kindly request all community members to contribute generously towards the rent and ongoing running costs of Harold Hill Musallah.\n\nMay Allah reward us abundantly — 700 times and more In sha Allah!\n\nBank Transfer Details:\nBank: Halifax Bank\nAccount Name: Dilwar Hussin\nSort Code: 11-00-51\nAccount Number: 00968082\n\nJazakAllahu Khairan for your generous support.',
      'Announcement',
      1
    );

    insertNotice.run(
      '🕐 Salah (Jamaat) Timings — From 27th July Onwards',
      'The following are the congregational Salah (Jamaat) timings for Harold Hill Musallah from 27th July onwards:\n\nFajr:      04:30 AM\nZuhr:     01:30 PM\nAsr:        07:00 PM\nMaghrib: Start time (varies with sunset)\nIsha:       10:15 PM\n\nAll brothers are requested to pray in congregation In Sha Allah.',
      'Updates',
      1
    );
  }

  // 4. Seed Media with empty/default
  const mediaCount = db.prepare('SELECT COUNT(*) as count FROM media').get() as { count: number };
  if (mediaCount.count === 0) {
    db.prepare(`
      INSERT INTO media (title, video_url, description, is_uploaded_file)
      VALUES (?, ?, ?, ?)
    `).run(
      'Daily Fajr Salah — Harold Hill Musallah',
      '',
      'Daily Fajr salah recording from Harold Hill Musallah. Upload a new MP4 recording from the Admin Portal.',
      0
    );
  }
}

initDb();

export default db;
