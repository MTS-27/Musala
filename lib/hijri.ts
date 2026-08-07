/**
 * Robust Islamic (Hijri) Calendar Date Calculation
 * Compatible with all Node.js environments (Vercel, AWS Lambda, Chrome, Safari, Edge)
 */
export function getHijriDate(date: Date = new Date()): { day: number; monthName: string; year: number; formatted: string } {
  // Try standard Intl.DateTimeFormat with valid BCP 47 tag 'en-u-ca-islamic-umalqura'
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    const parts = formatter.formatToParts(date);
    let day = 0;
    let monthName = '';
    let year = 0;

    for (const part of parts) {
      if (part.type === 'day') day = parseInt(part.value, 10);
      if (part.type === 'month') monthName = part.value;
      if (part.type === 'year') year = parseInt(part.value, 10);
    }

    if (day > 0 && monthName && year > 0) {
      return {
        day,
        monthName,
        year,
        formatted: `${day} ${monthName} ${year} AH`
      };
    }
  } catch (e) {
    // Graceful fallback to algorithmic calculation
  }

  // Algorithmic fallback
  return getHijriAlgorithmic(date);
}

function getHijriAlgorithmic(date: Date): { day: number; monthName: string; year: number; formatted: string } {
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();
  
  let m = month + 1;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;

  const islamicMonths = [
    'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Sha\'ban',
    'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'
  ];

  const hYear = Math.floor((jd - 1948440 + 10632) / 10631 * 30);
  const hMonth = Math.min(11, Math.max(0, Math.floor((jd - 1948440) % 354 / 29.5)));
  const hDay = Math.min(30, Math.max(1, Math.floor((jd - 1948440) % 29.5) + 1));

  return {
    day: hDay,
    monthName: islamicMonths[hMonth] || 'Safar',
    year: hYear,
    formatted: `${hDay} ${islamicMonths[hMonth] || 'Safar'} ${hYear} AH`
  };
}
