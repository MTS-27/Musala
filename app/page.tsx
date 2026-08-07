'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import PrayerTimesCard, { PrayerTimesData } from '@/components/PrayerTimesCard';
import ScheduleModal from '@/components/ScheduleModal';
import Noticeboard, { Notice } from '@/components/Noticeboard';
import MediaSection, { MediaData } from '@/components/MediaSection';
import DonationCard from '@/components/DonationCard';
import Footer from '@/components/Footer';
import { Sparkles, MapPin, ShieldCheck, Users } from 'lucide-react';

export default function Home() {
  const [prayerData, setPrayerData] = useState<PrayerTimesData | null>(null);
  const [fullSchedule, setFullSchedule] = useState<PrayerTimesData[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [media, setMedia] = useState<MediaData | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch initial data from backend API database routes
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        // 1. Fetch Prayer Times
        const resPrayer = await fetch('/api/prayer-times');
        const dataPrayer = await resPrayer.json();
        if (dataPrayer.success) {
          setPrayerData(dataPrayer.data);
          setFullSchedule(dataPrayer.schedule || []);
        }

        // 2. Fetch Notices
        const resNotices = await fetch('/api/notices');
        const dataNotices = await resNotices.json();
        if (dataNotices.success) {
          setNotices(dataNotices.data);
        }

        // 3. Fetch Media
        const resMedia = await fetch('/api/media');
        const dataMedia = await resMedia.json();
        if (dataMedia.success) {
          setMedia(dataMedia.data);
        }
      } catch (err) {
        console.error('Error loading homepage data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <Navbar onOpenSchedule={() => setIsScheduleModalOpen(true)} />

      <main className="flex-grow">
        
        {/* Sacred Hero Banner */}
        <section className="relative pt-8 sm:pt-14 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
          <div className="absolute top-0 right-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-10 w-60 sm:w-80 h-60 sm:h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center max-w-3xl mx-auto space-y-4 sm:space-y-6 relative z-10">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-emerald-950/80 border border-emerald-700/50 text-amber-300 text-xs font-semibold shadow-lg">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span>All Brothers Requested to Pray in Congregation</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              Harold Hill <br />
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent font-serif italic">
                Musallah
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed px-2">
              Your local congregation prayer space in Harold Hill. Stay connected with daily Salah (Jamaat) timings, community notices, and Fajr recordings.
            </p>

            {/* Quick Stat Badges */}
            <div className="pt-2 sm:pt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[11px] sm:text-xs font-medium text-slate-300">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-emerald-900/50">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Unit 12 Farringdon Grove, Harold Hill, RM3 8TD</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-emerald-900/50">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>5 Daily Congregational Prayers</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-emerald-900/50">
                <Users className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Open to All Brothers</span>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Prayer Times Section */}
        <PrayerTimesCard
          prayerData={prayerData}
          onOpenModal={() => setIsScheduleModalOpen(true)}
        />

        {/* Media Section: Fajr Salah & Talk Video Player */}
        <MediaSection media={media} />

        {/* Interactive Noticeboard */}
        <Noticeboard notices={notices} />

        {/* Donation & Community Contribution */}
        <DonationCard />

        {/* Musalla Etiquette & Community Guidelines */}
        <section className="w-full py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="p-6 sm:p-10 rounded-3xl glass-panel border border-emerald-900/50 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-emerald-950/40">
            <div className="max-w-3xl mb-6 sm:mb-8">
              <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
                <Users className="w-4 h-4" />
                <span>Sacred Space Etiquette</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Musallah Facilities & <span className="text-amber-400 font-serif">Etiquette</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-sm">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-emerald-900/40 space-y-2">
                <div className="text-2xl">🚿</div>
                <h3 className="font-bold text-white text-base">Wudu Facilities</h3>
                <p className="text-xs text-slate-300 leading-relaxed">Dedicated clean ablution areas available for brothers prior to prayer.</p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-emerald-900/40 space-y-2">
                <div className="text-2xl">🔇</div>
                <h3 className="font-bold text-white text-base">Maintain Silence</h3>
                <p className="text-xs text-slate-300 leading-relaxed">Please place all mobile devices on silent mode before entering the main prayer area.</p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-emerald-900/40 space-y-2">
                <div className="text-2xl">👟</div>
                <h3 className="font-bold text-white text-base">Shoe Racks</h3>
                <p className="text-xs text-slate-300 leading-relaxed">Kindly place all footwear neatly on the designated shoe racks at the entrance.</p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-emerald-900/40 space-y-2">
                <div className="text-2xl">🤲</div>
                <h3 className="font-bold text-white text-base">Pray in Congregation</h3>
                <p className="text-xs text-slate-300 leading-relaxed">All brothers are requested to pray in congregation In Sha Allah — 27 times the reward!</p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* 30-day Schedule Modal */}
      <ScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        schedule={fullSchedule}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
