import Link from 'next/link';
import { MapPin, Phone, Mail, Shield, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-950 border-t border-emerald-900/40 text-slate-400 text-xs py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        
        {/* Brand */}
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-900 flex items-center justify-center border border-amber-500/30">
              <span className="arabic-font text-xl text-amber-300 font-bold">م</span>
            </div>
            <span className="text-lg font-bold text-white">Harold Hill Musallah</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed max-w-md">
            A dedicated local prayer space providing daily congregational worship for all brothers and sisters. All brothers are requested to pray in congregation In Sha Allah.
          </p>
        </div>

        {/* Location & Contact */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Location</h4>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Unit 12 Farringdon Grove<br />Harold Hill<br />RM3 8TD</span>
            </li>
          </ul>
        </div>

        {/* Admin Link */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Administration</h4>
          <p className="text-slate-400 text-xs">
            Administrators can log in to update prayer times, post announcements, or upload Fajr video recordings.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-700/40 text-emerald-300 transition-colors font-medium text-xs"
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Admin Login Portal</span>
          </Link>
        </div>

      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-emerald-900/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <p>© {new Date().getFullYear()} Harold Hill Musallah. All rights reserved.</p>
        <p className="flex items-center justify-center gap-1 text-slate-500">
          <span>Built with devotion & care</span>
          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
        </p>
      </div>
    </footer>
  );
}
