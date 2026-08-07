'use client';

import { Sparkles, Video, ExternalLink, Upload, FileVideo } from 'lucide-react';

export interface MediaData {
  id?: number;
  title: string;
  video_url: string;
  description?: string;
  is_uploaded_file?: number;
  updated_at?: string;
}

interface MediaSectionProps {
  media: MediaData | null;
}

export default function MediaSection({ media }: MediaSectionProps) {
  const videoUrl = media?.video_url || '';
  const title = media?.title || 'Daily Fajr Salah — Harold Hill Musallah';
  const description = media?.description || 'Fajr salah recording from Harold Hill Musallah. Admin can upload the latest MP4 recording from the Admin Portal.';
  const isUploadedFile = media?.is_uploaded_file === 1;

  // Determine player type
  const hasVideo = videoUrl && videoUrl.trim() !== '';
  const isDirectVideo = isUploadedFile ||
    videoUrl.endsWith('.mp4') || videoUrl.endsWith('.webm') ||
    videoUrl.endsWith('.mov') || videoUrl.startsWith('/uploads/') ||
    videoUrl.startsWith('/api/uploads/');

  return (
    <section id="media-section" className="w-full py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="p-5 sm:p-10 rounded-3xl glass-panel border border-amber-500/30 shadow-2xl relative overflow-hidden bg-gradient-to-b from-slate-900 via-emerald-950/40 to-slate-900">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-3 sm:gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
              <Video className="w-4 h-4" />
              <span>Daily Fajr Media</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Fajr Salah <span className="text-amber-400 font-serif">Recordings</span>
            </h2>
          </div>

          <div className="px-3.5 py-1.5 rounded-full bg-emerald-950 border border-emerald-700/40 text-emerald-300 text-xs font-medium flex items-center gap-2 self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>Latest Recording</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          
          {/* Main Player — 8 columns on desktop */}
          <div className="lg:col-span-8">
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-amber-500/30 bg-slate-950 shadow-2xl">
              {!hasVideo ? (
                /* No video yet — placeholder */
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-500 bg-gradient-to-br from-slate-950 to-emerald-950/30">
                  <FileVideo className="w-16 h-16 text-emerald-900" />
                  <div className="text-center px-4">
                    <p className="text-sm font-semibold text-slate-400">No recording uploaded yet</p>
                    <p className="text-xs text-slate-500 mt-1">Admin can upload today's Fajr MP4 recording from the Admin Portal</p>
                  </div>
                </div>
              ) : isDirectVideo ? (
                <video
                  controls
                  preload="metadata"
                  className="w-full h-full object-cover"
                  key={videoUrl}
                >
                  <source src={videoUrl} type="video/mp4" />
                  <source src={videoUrl} type="video/webm" />
                  Your browser does not support video playback.
                </video>
              ) : (
                <iframe
                  src={videoUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                ></iframe>
              )}
            </div>
          </div>

          {/* Info Box — 4 columns on desktop */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full space-y-4 sm:space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Harold Hill Musallah</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
                {title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {description}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-900/50 text-xs text-slate-400 space-y-2">
              <div className="flex justify-between">
                <span>Location:</span>
                <span className="text-emerald-300 font-semibold">Harold Hill Musallah</span>
              </div>
              <div className="flex justify-between">
                <span>Address:</span>
                <span className="text-slate-300">Unit 12 Farringdon Grove</span>
              </div>
              <div className="flex justify-between">
                <span>Format:</span>
                <span className="text-amber-300 font-semibold flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  {isDirectVideo ? 'MP4 Video File' : hasVideo ? 'Embedded Video' : 'No Recording Yet'}
                </span>
              </div>
              {media?.updated_at && (
                <div className="pt-2 border-t border-emerald-950 flex justify-between items-center text-amber-400">
                  <span className="font-medium text-[11px]">Last Updated</span>
                  <span className="text-[11px]">{new Date(media.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
