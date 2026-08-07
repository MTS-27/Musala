'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, Lock, Mail, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState<string>('admin@musalla.local');
  const [password, setPassword] = useState<string>('AdminPass123!');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to authenticate');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/admin/dashboard');
        router.refresh();
      }, 500);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen sacred-gradient-bg flex flex-col justify-center items-center p-4">
      {/* Back to Site Link */}
      <Link
        href="/"
        className="absolute top-6 left-6 inline-flex items-center space-x-2 text-xs text-slate-400 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Public Website</span>
      </Link>

      <div className="w-full max-w-md p-8 rounded-3xl glass-panel border border-amber-500/30 shadow-2xl bg-slate-900/90 relative overflow-hidden">
        
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-950 border border-amber-500/40 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-950/80">
            <Shield className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Musalla Admin Portal</h1>
          <p className="text-xs text-slate-400 mt-1">Sign in to manage prayer times, notices & media</p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-800/50 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>Authentication successful! Opening dashboard...</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@musalla.local"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 text-sm transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 text-sm transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-950/50 border border-amber-400/40 disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Log In to Dashboard</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Box */}
        <div className="mt-8 pt-6 border-t border-emerald-950 text-center">
          <p className="text-[11px] text-slate-400 mb-1 font-medium">Default Administrator Credentials:</p>
          <div className="inline-block p-2 rounded-lg bg-emerald-950/60 border border-emerald-800/40 font-mono text-[11px] text-emerald-300">
            <span>Email: admin@musalla.local</span> <br />
            <span>Pass: AdminPass123!</span>
          </div>
        </div>

      </div>
    </div>
  );
}
