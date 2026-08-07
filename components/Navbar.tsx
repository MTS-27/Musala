'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, Shield, Sparkles, Menu, X, Calendar, Video, Bell } from 'lucide-react';

export default function Navbar({ onOpenSchedule }: { onOpenSchedule?: () => void }) {
  const [time, setTime] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/90 border-b border-emerald-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo & Name */}
          <Link href="/" className="flex items-center space-x-2.5 sm:space-x-3 group shrink-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-900 flex items-center justify-center border border-amber-500/30 shadow-lg shadow-emerald-950/50 group-hover:border-amber-400 transition-all">
              <span className="arabic-font text-xl sm:text-2xl font-bold text-amber-300">م</span>
            </div>
            <div>
              <span className="text-base sm:text-xl font-bold tracking-tight text-white group-hover:text-amber-300 transition-colors">
                Harold Hill <span className="text-amber-400 font-serif">Musallah</span>
              </span>
              <p className="text-[10px] sm:text-xs text-emerald-400/80 font-medium">Unit 12 Farringdon Grove, RM3 8TD</p>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <a href="#prayer-times" className="text-slate-300 hover:text-amber-400 transition-colors flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-400" />
              Prayer Schedule
            </a>
            <a href="#media-section" className="text-slate-300 hover:text-amber-400 transition-colors flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Fajr Recordings
            </a>
            <a href="#noticeboard" className="text-slate-300 hover:text-amber-400 transition-colors flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-400" />
              Noticeboard
            </a>
            {onOpenSchedule && (
              <button 
                onClick={onOpenSchedule}
                className="text-emerald-300 hover:text-amber-300 transition-colors flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4 text-emerald-400" />
                Monthly Schedule
              </button>
            )}
          </nav>

          {/* Desktop Right Action & Live Clock */}
          <div className="hidden lg:flex items-center space-x-5">
            <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-800/40 text-emerald-300 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{time || '--:--:--'}</span>
            </div>

            <Link
              href="/admin/dashboard"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 text-white font-medium text-xs hover:from-amber-500 hover:to-amber-600 transition-all shadow-md shadow-amber-950/40 border border-amber-400/30"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>

          {/* Mobile Right Controls */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Live Clock Badge for mobile */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/40 text-emerald-300 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{time ? time.replace(':00 ', ' ') : '--:--'}</span>
            </div>

            <Link
              href="/admin/dashboard"
              className="p-2 rounded-lg bg-amber-600/20 text-amber-400 border border-amber-500/30 text-xs flex items-center justify-center min-h-[38px] min-w-[38px]"
              title="Admin Portal"
            >
              <Shield className="w-4 h-4" />
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-300 hover:text-white rounded-lg bg-slate-900 border border-emerald-900/40 min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-amber-400" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950/98 border-b border-emerald-900/50 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2">
          <a
            href="#prayer-times"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-emerald-900/40 font-medium text-sm border border-emerald-950"
          >
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Today's Prayer Schedule</span>
          </a>
          
          <a
            href="#media-section"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-emerald-900/40 font-medium text-sm border border-emerald-950"
          >
            <Video className="w-4 h-4 text-amber-400" />
            <span>Fajr Recordings & Talks</span>
          </a>

          <a
            href="#noticeboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-emerald-900/40 font-medium text-sm border border-emerald-950"
          >
            <Bell className="w-4 h-4 text-emerald-400" />
            <span>Noticeboard Bulletin</span>
          </a>

          {onOpenSchedule && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSchedule();
              }}
              className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-amber-300 bg-amber-950/40 border border-amber-500/30 font-semibold text-sm"
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>View 30-Day Timetable</span>
            </button>
          )}

          <div className="pt-2">
            <Link
              href="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 text-white font-bold text-xs"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Portal Login</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
