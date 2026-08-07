import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifySession } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const todayStr = new Date().toISOString().split('T')[0];
    const dateParam = searchParams.get('date') || todayStr;

    // Ensure database always has schedule for the upcoming 30 days
    ensureUpcomingSchedule(todayStr);

    // Fetch prayer times for requested date
    let prayerTime = db.prepare('SELECT * FROM prayer_times WHERE date = ?').get(dateParam);

    // If exact date not found, get closest date available
    if (!prayerTime) {
      prayerTime = db.prepare('SELECT * FROM prayer_times ORDER BY ABS(JULIANDAY(date) - JULIANDAY(?)) ASC LIMIT 1').get(dateParam);
    }

    // Fetch rolling 30-day schedule starting from TODAY into future months
    const allSchedule = db.prepare(`
      SELECT * FROM prayer_times 
      WHERE date >= ? 
      ORDER BY date ASC 
      LIMIT 30
    `).all(todayStr);

    return NextResponse.json({
      success: true,
      data: prayerTime || {
        date: dateParam,
        fajr: '04:30',
        dhuhr: '13:15',
        asr: '17:00',
        maghrib: '20:30',
        isha: '22:00'
      },
      schedule: allSchedule
    });
  } catch (error) {
    console.error('Error fetching prayer times:', error);
    return NextResponse.json({ success: false, error: 'Failed to load prayer times' }, { status: 500 });
  }
}

/**
 * Ensures at least 30 upcoming days exist in the database starting from today
 */
function ensureUpcomingSchedule(todayStr: string) {
  const countObj = db.prepare('SELECT COUNT(*) as c FROM prayer_times WHERE date >= ?').get(todayStr) as { c: number };
  
  if (countObj.c < 30) {
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO prayer_times (date, fajr, dhuhr, asr, maghrib, isha)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    // Fetch the latest existing prayer times to use as baseline default
    const latest = db.prepare('SELECT * FROM prayer_times ORDER BY date DESC LIMIT 1').get() as any;
    const baseFajr = latest?.fajr || '04:30';
    const baseDhuhr = latest?.dhuhr || '13:15';
    const baseAsr = latest?.asr || '17:00';
    const baseMaghrib = latest?.maghrib || '20:30';
    const baseIsha = latest?.isha || '22:00';

    const baseDate = new Date(todayStr + 'T00:00:00');
    for (let i = 0; i < 45; i++) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + i);
      const dateKey = d.toISOString().split('T')[0];

      insertStmt.run(dateKey, baseFajr, baseDhuhr, baseAsr, baseMaghrib, baseIsha);
    }
  }
}

export async function POST(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Check if this is a Batch Month Update
    if (body.batchMonth) {
      const { year, month, fajr, dhuhr, asr, maghrib, isha } = body;
      if (!year || !month || !fajr || !dhuhr || !asr || !maghrib || !isha) {
        return NextResponse.json({ success: false, error: 'Missing batch month fields' }, { status: 400 });
      }

      // Calculate total days in that month
      const daysInMonth = new Date(Number(year), Number(month), 0).getDate();
      const insertStmt = db.prepare(`
        INSERT INTO prayer_times (date, fajr, dhuhr, asr, maghrib, isha, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(date) DO UPDATE SET
          fajr = excluded.fajr,
          dhuhr = excluded.dhuhr,
          asr = excluded.asr,
          maghrib = excluded.maghrib,
          isha = excluded.isha,
          updated_at = CURRENT_TIMESTAMP
      `);

      for (let day = 1; day <= daysInMonth; day++) {
        const dayStr = day < 10 ? `0${day}` : `${day}`;
        const monthStr = Number(month) < 10 ? `0${Number(month)}` : `${month}`;
        const dateKey = `${year}-${monthStr}-${dayStr}`;

        insertStmt.run(dateKey, fajr, dhuhr, asr, maghrib, isha);
      }

      return NextResponse.json({
        success: true,
        message: `Successfully set prayer times for all ${daysInMonth} days of ${year}-${month} in database!`
      });
    }

    // Otherwise Single Date Update
    const { date, fajr, dhuhr, asr, maghrib, isha } = body;
    if (!date || !fajr || !dhuhr || !asr || !maghrib || !isha) {
      return NextResponse.json({ success: false, error: 'Missing required prayer time fields' }, { status: 400 });
    }

    const stmt = db.prepare(`
      INSERT INTO prayer_times (date, fajr, dhuhr, asr, maghrib, isha, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(date) DO UPDATE SET
        fajr = excluded.fajr,
        dhuhr = excluded.dhuhr,
        asr = excluded.asr,
        maghrib = excluded.maghrib,
        isha = excluded.isha,
        updated_at = CURRENT_TIMESTAMP
    `);

    stmt.run(date, fajr, dhuhr, asr, maghrib, isha);

    const updated = db.prepare('SELECT * FROM prayer_times WHERE date = ?').get(date);

    return NextResponse.json({
      success: true,
      message: 'Prayer times saved successfully to backend database!',
      data: updated
    });
  } catch (error) {
    console.error('Error updating prayer times:', error);
    return NextResponse.json({ success: false, error: 'Failed to update prayer times' }, { status: 500 });
  }
}
