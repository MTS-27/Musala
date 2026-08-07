'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Sun, Sunrise, Sunset, Moon, Sparkles, AlertCircle, ChevronRight } from 'lucide-react';
import { getHijriDate } from '@/lib/hijri';

export interface PrayerTimesData {
  id?: number;
  date: string;
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

interface PrayerTimesCardProps {
  prayerData: PrayerTimesData | null;
  onOpenModal: () => void;
}

interface NextPrayerInfo {
  name: string;
  time: string;
  timeRemaining: string;
}

export default function PrayerTimesCard({ prayerData, onOpenModal }: PrayerTimesCardProps) {
  const [hijri, setHijri] = useState<string>('');
  const [gregorian, setGregorian] = useState<string>('');
  const [nextPrayer, setNextPrayer] = useState<NextPrayerInfo | null>(null);

  // Compute Hijri & Gregorian dates
  useEffect(() => {
    const now = new Date();
    const hijriInfo = getHijriDate(now);
    setHijri(hijriInfo.formatted);
    setGregorian(now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);

  // Compute next prayer countdown
  useEffect(() => {
    if (!prayerData) return;

    const calculateNextPrayer = () => {
      const now = new Date();
      const prayers = [
        { name: 'Fajr', time: prayerData.fajr },
        { name: 'Dhuhr', time: prayerData.dhuhr },
        { name: 'Asr', time: prayerData.asr },
        { name: 'Maghrib', time: prayerData.maghrib },
        { name: 'Isha', time: prayerData.isha },
      ];

      let upcoming: { name: string; time: string; diffMs: number } | null = null;

      for (const p of prayers) {
        const [hours, minutes] = p.time.split(':').map(Number);
        const pDate = new Date(now);
        pDate.setHours(hours, minutes, 0, 0);

        const diff = pDate.getTime() - now.getTime();
        if (diff > 0) {
          upcoming = { name: p.name, time: p.time, diffMs: diff };
          break;
        }
      }

      // If all prayers today have passed, next prayer is Fajr tomorrow
      if (!upcoming) {
        const [hours, minutes] = prayerData.fajr.split(':').map(Number);
        const tomorrowFajr = new Date(now);
        tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
        tomorrowFajr.setHours(hours, minutes, 0, 0);
        upcoming = { name: 'Fajr (Tomorrow)', time: prayerData.fajr, diffMs: tomorrowFajr.getTime() - now.getTime() };
      }

      // Format remaining time hh:mm:ss
      const totalSec = Math.floor(upcoming.diffMs / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      const formattedRemaining = `${hrs > 0 ? `${hrs}h ` : ''}${mins}m ${secs}s`;

      setNextPrayer({
        name: upcoming.name,
        time: upcoming.time,
        timeRemaining: formattedRemaining,
      });
    };

    calculateNextPrayer();
    const interval = setInterval(calculateNextPrayer, 1000);
    return () => clearInterval(interval);
  }, [prayerData]);

  const prayerItems = [
    { key: 'fajr', name: 'Fajr', arabicName: 'الفجر', icon: Sunrise, time: prayerData?.fajr || '04:30' },
    { key: 'dhuhr', name: 'Dhuhr', arabicName: 'الظهر', icon: Sun, time: prayerData?.dhuhr || '13:15' },
    { key: 'asr', name: 'Asr', arabicName: 'العصر', icon: Sun, time: prayerData?.asr || '17:00' },
    { key: 'maghrib', name: 'Maghrib', arabicName: 'المغرب', icon: Sunset, time: prayerData?.maghrib || '20:30' },
    { key: 'isha', name: 'Isha', arabicName: 'العشاء', icon: Moon, time: prayerData?.isha || '22:00' },
  ];

  return (
    <section id="prayer-times" className="w-full py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Section Header & Date Badges */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Daily Congregational Schedule</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Today's Prayer <span className="text-amber-400 font-serif">Times</span>
          </h2>
        </div>

        {/* Date Badges */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl glass-panel border border-emerald-800/40 text-slate-200 text-xs sm:text-sm font-medium flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            <span>{gregorian || 'Loading date...'}</span>
          </div>
          <div className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-semibold flex items-center gap-2">
            <span className="arabic-font text-sm sm:text-base">🌙</span>
            <span>{hijri || 'Loading Hijri...'}</span>
          </div>
        </div>
      </div>

      {/* Next Prayer Countdown Card */}
      {nextPrayer && (
        <div className="mb-6 sm:mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border border-amber-500/40 shadow-2xl relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-xl sm:text-2xl font-bold shrink-0">
              ⏳
            </div>
            <div>
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-amber-400/90">Upcoming Congregation</p>
              <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 flex-wrap">
                <span>{nextPrayer.name}</span>
                <span className="text-emerald-400 text-base sm:text-lg font-mono">({nextPrayer.time})</span>
              </h3>
            </div>
          </div>

          <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-emerald-900/60">
            <div className="text-left sm:text-right">
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Starts in approx.</p>
              <p className="text-xl sm:text-3xl font-extrabold font-mono text-amber-300 tracking-wider">
                {nextPrayer.timeRemaining}
              </p>
            </div>
            <button
              onClick={onOpenModal}
              className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/50 text-xs font-medium transition-colors flex items-center gap-1 shrink-0 active:scale-95"
            >
              <span>30-Day Schedule</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 5 Daily Prayer Cards (Fajr, Dhuhr, Asr, Maghrib, Isha) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {prayerItems.map((item) => {
          const Icon = item.icon;
          const isNext = nextPrayer?.name.includes(item.name);

          return (
            <div
              key={item.key}
              className={`p-4 sm:p-6 rounded-2xl glass-panel glass-panel-hover flex flex-row sm:flex-col justify-between items-center sm:items-start relative overflow-hidden transition-all ${
                isNext ? 'border-amber-400/80 bg-emerald-950/80 ring-2 ring-amber-400/40 shadow-lg shadow-emerald-950' : ''
              }`}
            >
              {isNext && (
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px] sm:text-[10px] uppercase tracking-wider">
                  Next
                </div>
              )}

              <div className="flex items-center sm:block space-x-3 sm:space-x-0 w-full sm:w-auto">
                <div className="flex items-center justify-between sm:mb-4 w-full">
                  <div className={`p-2 sm:p-2.5 rounded-xl ${isNext ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-950 text-emerald-400'}`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="arabic-font text-xl sm:text-2xl text-slate-400 font-bold hidden sm:inline">{item.arabicName}</span>
                </div>
                
                <div>
                  <h4 className="text-base sm:text-lg font-bold text-white mb-0.5">{item.name}</h4>
                  <p className="text-[11px] text-slate-400 font-medium hidden sm:block">Daily Congregation</p>
                </div>
              </div>

              <div className="sm:mt-4 sm:pt-4 sm:border-t sm:border-emerald-900/40 flex items-baseline justify-end sm:justify-between w-auto sm:w-full">
                <span className="text-xs text-slate-400 font-medium hidden sm:inline">Iqamah</span>
                <span className="text-xl sm:text-2xl font-black font-mono text-amber-300">{item.time}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Exclusion Note */}
      <div className="mt-6 text-center">
        <p className="text-[11px] sm:text-xs text-slate-400 flex items-center justify-center gap-1.5 leading-relaxed max-w-xl mx-auto px-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Note: This Musalla facility handles daily 5 salahs. Jummah prayers are held at the central mosque.</span>
        </p>
      </div>
    </section>
  );
}
