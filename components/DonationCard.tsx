'use client';

import { useState } from 'react';
import { Heart, Copy, Check, Building2, User, CreditCard, Sparkles } from 'lucide-react';

export default function DonationCard() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  return (
    <section id="donate" className="w-full py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="p-6 sm:p-10 rounded-3xl glass-panel border border-amber-500/40 shadow-2xl relative overflow-hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950">
        
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Message (7 columns) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <Heart className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>Musalla Support & Sadaqah</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Contribute Towards Rent & <span className="text-amber-400 font-serif">Running Costs</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              All brothers and sisters are kindly requested to contribute generously towards the rent and ongoing operational costs of <strong className="text-white">Harold Hill Musallah</strong>.
            </p>

            <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs sm:text-sm font-medium flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <span>May Allah reward us abundantly — <strong>up to 700 times</strong> or more In sha Allah!</span>
            </div>
          </div>

          {/* Bank Details Box (5 columns) */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950/90 border border-emerald-800/60 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-900/60">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>Bank Transfer Details</span>
              </h3>
              <span className="text-[11px] text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                JazakAllahu Khairan
              </span>
            </div>

            <div className="space-y-3 text-xs">
              
              {/* Bank Name */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-emerald-950">
                <div className="flex items-center gap-2.5 text-slate-300">
                  <Building2 className="w-4 h-4 text-amber-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Bank</p>
                    <p className="text-sm font-bold text-white">Halifax Bank</p>
                  </div>
                </div>
              </div>

              {/* Account Name */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-emerald-950">
                <div className="flex items-center gap-2.5 text-slate-300">
                  <User className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Account Name</p>
                    <p className="text-sm font-bold text-white">Dilwar Hussin</p>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard('Dilwar Hussin', 'name')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedField === 'name' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === 'name' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Sort Code */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-emerald-950">
                <div className="flex items-center gap-2.5 text-slate-300">
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Sort Code</p>
                    <p className="text-sm font-bold font-mono text-amber-300">11-00-51</p>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard('11-00-51', 'sort')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedField === 'sort' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === 'sort' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Account Number */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-emerald-950">
                <div className="flex items-center gap-2.5 text-slate-300">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Account Number</p>
                    <p className="text-sm font-bold font-mono text-amber-300">00968082</p>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard('00968082', 'account')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedField === 'account' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === 'account' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
