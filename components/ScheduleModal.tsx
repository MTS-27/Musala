'use client';

import { X, Calendar } from 'lucide-react';
import { PrayerTimesData } from './PrayerTimesCard';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  schedule: PrayerTimesData[];
}

export default function ScheduleModal({ isOpen, onClose, schedule }: ScheduleModalProps) {
  if (!isOpen) return null;

  // Safe date parsing helper to prevent date string formatting errors across browsers/Vercel
  const formatRowDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const cleanDateStr = dateStr.split('T')[0];
      const [year, month, day] = cleanDateStr.split('-').map(Number);
      if (year && month && day) {
        const d = new Date(year, month - 1, day);
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      }
      return dateStr;
    } catch (e) {
      return dateStr;
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] sm:max-h-[85vh] p-5 sm:p-8 rounded-t-3xl sm:rounded-3xl glass-panel border border-amber-500/40 shadow-2xl bg-slate-900 flex flex-col">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 sm:pb-6 border-b border-emerald-900/40 shrink-0">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 font-semibold text-[11px] sm:text-xs uppercase tracking-wider mb-1">
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Full Prayer Schedule</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">30-Day Congregational Timetable</h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white bg-emerald-950 border border-emerald-800/40 transition-colors shrink-0"
            aria-label="Close Timetable Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Schedule Table Container */}
        <div className="overflow-y-auto overflow-x-auto my-4 sm:my-6 pr-1 space-y-2 flex-grow">
          <table className="w-full text-left text-xs sm:text-sm min-w-[500px]">
            <thead className="sticky top-0 bg-slate-950 text-slate-400 text-[11px] sm:text-xs font-semibold uppercase tracking-wider border-b border-emerald-900/60 z-10">
              <tr>
                <th className="py-2.5 px-3 sm:py-3 sm:px-4">Date</th>
                <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-emerald-400 font-bold">Fajr</th>
                <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-amber-300 font-bold">Dhuhr</th>
                <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-amber-400 font-bold">Asr</th>
                <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-emerald-300 font-bold">Maghrib</th>
                <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-indigo-300 font-bold">Isha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-950/60 font-mono">
              {schedule.map((row) => {
                const isToday = row.date === todayStr;
                return (
                  <tr
                    key={row.date}
                    className={`hover:bg-emerald-950/40 transition-colors ${
                      isToday ? 'bg-emerald-950/80 font-bold text-amber-300 border-l-4 border-amber-400' : 'text-slate-200'
                    }`}
                  >
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 font-sans font-medium">
                      {formatRowDate(row.date)}
                      {isToday && <span className="ml-2 text-[9px] sm:text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded font-bold uppercase font-sans">Today</span>}
                    </td>
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 text-emerald-400">{row.fajr}</td>
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 text-amber-300">{row.dhuhr}</td>
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 text-amber-400">{row.asr}</td>
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 text-emerald-300">{row.maghrib}</td>
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 text-indigo-300">{row.isha}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="pt-3 sm:pt-4 border-t border-emerald-900/40 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 shrink-0">
          <span className="text-[11px] sm:text-xs text-center sm:text-left">* Excludes Jummah (held at central mosque).</span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors active:scale-95"
          >
            Close Timetable
          </button>
        </div>

      </div>
    </div>
  );
}
