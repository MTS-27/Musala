'use client';

import { useState } from 'react';
import { Bell, Pin, Calendar, Tag, ChevronRight, X } from 'lucide-react';

export interface Notice {
  id: number;
  title: string;
  content: string;
  category: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

interface NoticeboardProps {
  notices: Notice[];
}

export default function Noticeboard({ notices }: NoticeboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeNotice, setActiveNotice] = useState<Notice | null>(null);

  const categories = ['All', 'Announcement', 'Events', 'Updates'];

  const filteredNotices = notices.filter((notice) => {
    if (selectedCategory === 'All') return true;
    return notice.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <section id="noticeboard" className="w-full py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Section Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
            <Bell className="w-4 h-4" />
            <span>Community Bulletin & Updates</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Musalla <span className="text-amber-400 font-serif">Noticeboard</span>
          </h2>
        </div>

        {/* Category Filters with Touch Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 active:scale-95 ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-emerald-950/60 text-slate-300 hover:bg-emerald-900/60 border border-emerald-800/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notices Grid */}
      {filteredNotices.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl glass-panel text-center">
          <p className="text-slate-400 text-sm font-medium">No announcements in this category right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              onClick={() => setActiveNotice(notice)}
              className={`p-5 sm:p-6 rounded-2xl glass-panel glass-panel-hover flex flex-col justify-between cursor-pointer relative group transition-all active:scale-[0.99] ${
                notice.pinned ? 'border-amber-500/40 bg-gradient-to-b from-emerald-950/90 to-slate-900/90' : ''
              }`}
            >
              {notice.pinned === 1 && (
                <div className="absolute top-4 right-4 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/80 border border-amber-500/40 px-2.5 py-1 rounded-full">
                  <Pin className="w-3 h-3 fill-amber-400" />
                  <span>Pinned</span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 mb-2.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{notice.category}</span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white mb-2.5 line-clamp-2 group-hover:text-amber-300 transition-colors leading-snug">
                  {notice.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 leading-relaxed mb-4 sm:mb-6">
                  {notice.content}
                </p>
              </div>

              <div className="pt-3 sm:pt-4 border-t border-emerald-900/40 flex items-center justify-between text-[11px] sm:text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  {new Date(notice.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>

                <span className="text-amber-400 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read Notice
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notice Detail Modal - Touch Optimized */}
      {activeNotice && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl max-h-[90vh] p-6 sm:p-8 rounded-t-3xl sm:rounded-3xl glass-panel border border-amber-500/40 shadow-2xl bg-slate-900 flex flex-col">
            
            <button
              onClick={() => setActiveNotice(null)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full text-slate-400 hover:text-white bg-emerald-950 border border-emerald-800/40 transition-colors"
              aria-label="Close Notice Modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
              <Tag className="w-4 h-4" />
              <span>{activeNotice.category}</span>
              {activeNotice.pinned === 1 && (
                <span className="ml-2 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 text-[10px]">
                  Pinned Notice
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-3xl font-extrabold text-white mb-3 pr-8 leading-snug">
              {activeNotice.title}
            </h2>

            <div className="text-xs text-slate-400 mb-4 flex items-center gap-2 pb-3 border-b border-emerald-900/40 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>Posted on {new Date(activeNotice.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            <div className="text-slate-200 leading-relaxed text-sm whitespace-pre-wrap overflow-y-auto pr-2 flex-grow">
              {activeNotice.content}
            </div>

            <div className="mt-6 pt-4 border-t border-emerald-900/40 flex justify-end shrink-0">
              <button
                onClick={() => setActiveNotice(null)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors active:scale-95"
              >
                Close Announcement
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
