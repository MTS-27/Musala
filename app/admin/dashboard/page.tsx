'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Shield, LogOut, Clock, Bell, Video, Save, Plus, Trash2, Edit3, CheckCircle,
  AlertCircle, ArrowLeft, RefreshCw, Calendar, Pin, Layers, Upload, FileVideo, X as XIcon
} from 'lucide-react';
import { PrayerTimesData } from '@/components/PrayerTimesCard';
import { Notice } from '@/components/Noticeboard';
import { MediaData } from '@/components/MediaSection';
import { formatVideoUrl } from '@/lib/mediaUtils';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'prayer' | 'notices' | 'media'>('prayer');
  const [adminUser, setAdminUser] = useState<{ email: string } | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  // Status notification state
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 1. Single Day Prayer Times State
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [prayerForm, setPrayerForm] = useState<PrayerTimesData>({
    date: new Date().toISOString().split('T')[0],
    fajr: '04:30',
    dhuhr: '13:15',
    asr: '17:00',
    maghrib: '20:30',
    isha: '22:00'
  });
  const [savingPrayer, setSavingPrayer] = useState<boolean>(false);

  // 1b. Batch Month Prayer Times State
  const [batchYear, setBatchYear] = useState<string>(new Date().getFullYear().toString());
  const [batchMonth, setBatchMonth] = useState<string>((new Date().getMonth() + 1).toString().padStart(2, '0'));
  const [batchForm, setBatchForm] = useState({
    fajr: '04:30',
    dhuhr: '13:15',
    asr: '17:00',
    maghrib: '20:30',
    isha: '22:00'
  });
  const [savingBatch, setSavingBatch] = useState<boolean>(false);
  const [mode, setMode] = useState<'single' | 'batch'>('single');

  // 2. Notices State
  const [noticesList, setNoticesList] = useState<Notice[]>([]);
  const [editingNoticeId, setEditingNoticeId] = useState<number | null>(null);
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    category: 'Announcement',
    pinned: false
  });
  const [savingNotice, setSavingNotice] = useState<boolean>(false);

  // 3. Media State
  const [mediaForm, setMediaForm] = useState<MediaData>({
    title: 'Daily Fajr Salah — Harold Hill Musallah',
    video_url: '',
    description: 'Daily Fajr salah recording from Harold Hill Musallah.',
    is_uploaded_file: 0
  });
  const [savingMedia, setSavingMedia] = useState<boolean>(false);
  // MP4 File Upload State
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [uploadingFile, setUploadingFile] = useState<boolean>(false);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');

  // Verify authentication on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!res.ok || !data.authenticated) {
          router.push('/admin/login');
        } else {
          setAdminUser(data.user);
          loadDashboardData();
        }
      } catch (err) {
        router.push('/admin/login');
      } finally {
        setAuthChecking(false);
      }
    }
    checkAuth();
  }, [router]);

  // Load all initial database records
  const loadDashboardData = async () => {
    try {
      // Fetch prayer times for selected date
      const resPrayer = await fetch(`/api/prayer-times?date=${selectedDate}`);
      const dataPrayer = await resPrayer.json();
      if (dataPrayer.success && dataPrayer.data) {
        setPrayerForm(dataPrayer.data);
      }

      // Fetch notices
      const resNotices = await fetch('/api/notices');
      const dataNotices = await resNotices.json();
      if (dataNotices.success) {
        setNoticesList(dataNotices.data);
      }

      // Fetch media
      const resMedia = await fetch('/api/media');
      const dataMedia = await resMedia.json();
      if (dataMedia.success && dataMedia.data) {
        setMediaForm(dataMedia.data);
      }
    } catch (err) {
      showFeedback('error', 'Failed to load initial admin data');
    }
  };

  // Reload prayer times when date input changes
  useEffect(() => {
    if (!adminUser) return;
    async function fetchPrayerForDate() {
      const res = await fetch(`/api/prayer-times?date=${selectedDate}`);
      const data = await res.json();
      if (data.success && data.data) {
        setPrayerForm(data.data);
      } else {
        setPrayerForm({
          date: selectedDate,
          fajr: '04:30',
          dhuhr: '13:15',
          asr: '17:00',
          maghrib: '20:30',
          isha: '22:00'
        });
      }
    }
    fetchPrayerForDate();
  }, [selectedDate, adminUser]);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Handle Logout
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  // ----------------------------------------------------
  // 1. Save Single Day Prayer Times
  // ----------------------------------------------------
  const handleSavePrayerTimes = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrayer(true);
    try {
      const res = await fetch('/api/prayer-times', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...prayerForm,
          date: selectedDate
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      showFeedback('success', `Prayer times for ${selectedDate} saved to database!`);
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to save prayer times');
    } finally {
      setSavingPrayer(false);
    }
  };

  // ----------------------------------------------------
  // 1b. Batch Set Entire Month
  // ----------------------------------------------------
  const handleSaveBatchMonth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBatch(true);
    try {
      const res = await fetch('/api/prayer-times', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchMonth: true,
          year: batchYear,
          month: batchMonth,
          ...batchForm
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      showFeedback('success', data.message || `Set prayer times for entire month (${batchYear}-${batchMonth})!`);
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to batch update month');
    } finally {
      setSavingBatch(false);
    }
  };

  // ----------------------------------------------------
  // 2. Save / Edit / Delete Notice
  // ----------------------------------------------------
  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNotice(true);
    try {
      const endpoint = '/api/notices';
      const method = editingNoticeId ? 'PUT' : 'POST';
      const payload = editingNoticeId
        ? { id: editingNoticeId, ...noticeForm }
        : noticeForm;

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      showFeedback('success', editingNoticeId ? 'Notice updated in database!' : 'New notice published to database!');
      setNoticeForm({ title: '', content: '', category: 'Announcement', pinned: false });
      setEditingNoticeId(null);
      loadDashboardData();
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to save notice');
    } finally {
      setSavingNotice(false);
    }
  };

  const handleEditNoticeClick = (notice: Notice) => {
    setEditingNoticeId(notice.id);
    setNoticeForm({
      title: notice.title,
      content: notice.content,
      category: notice.category,
      pinned: notice.pinned === 1
    });
  };

  const handleDeleteNotice = async (id: number) => {
    if (!confirm('Are you sure you want to delete this notice post?')) return;
    try {
      const res = await fetch(`/api/notices?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      showFeedback('success', 'Notice deleted from database');
      loadDashboardData();
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to delete notice');
    }
  };

  // ----------------------------------------------------
  // 3a. Upload MP4 File then save to DB
  // ----------------------------------------------------
  const handleUploadAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      showFeedback('error', 'Please select an MP4 video file to upload.');
      return;
    }

    const fileMb = uploadFile.size / (1024 * 1024);

    setUploadingFile(true);
    setUploadProgress('Uploading video file...');
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      
      let uploadData: any = {};
      const contentType = uploadRes.headers.get('content-type') || '';
      
      if (contentType.includes('application/json')) {
        uploadData = await uploadRes.json();
      } else {
        const textResp = await uploadRes.text();
        if (uploadRes.status === 413 || textResp.includes('PAYLOAD_TOO_LARGE') || textResp.includes('Payload Too Large')) {
          throw new Error(`File is too large for direct serverless upload (${fileMb.toFixed(1)}MB). Vercel limits direct API uploads to 4.5MB. Please use the "Paste Video URL" tab to insert a Google Drive, Dropbox, or MP4 video link for larger files.`);
        }
        throw new Error(`Upload server error (${uploadRes.status}). Please try again or use a video link.`);
      }

      if (!uploadRes.ok || !uploadData.success) throw new Error(uploadData.error || 'Upload failed');

      setUploadProgress('Saving to database...');
      setUploadedUrl(uploadData.url);

      // Save the uploaded URL to media DB
      const saveRes = await fetch('/api/media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: mediaForm.title,
          video_url: uploadData.url,
          description: mediaForm.description,
          is_uploaded_file: 1
        })
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok || !saveData.success) throw new Error(saveData.error);

      setMediaForm(prev => ({ ...prev, video_url: uploadData.url, is_uploaded_file: 1 }));
      showFeedback('success', `MP4 file uploaded & saved! (${fileMb.toFixed(1)}MB)`);
      setUploadProgress('');
      setUploadFile(null);
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to upload video file');
      setUploadProgress('');
    } finally {
      setUploadingFile(false);
    }
  };

  // ----------------------------------------------------
  // 3b. Save URL-based media link
  // ----------------------------------------------------
  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMedia(true);
    try {
      const res = await fetch('/api/media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...mediaForm, is_uploaded_file: 0 })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      showFeedback('success', 'Fajr video link saved to database!');
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to update media link');
    } finally {
      setSavingMedia(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen sacred-gradient-bg flex items-center justify-center text-slate-300">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
          <span>Verifying Admin Authorization...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sacred-gradient-bg flex flex-col text-slate-100">
      
      {/* Top Admin Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-emerald-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center space-x-4">
            <Link
              href="/"
              className="p-2 rounded-lg bg-emerald-950 text-slate-300 hover:text-white border border-emerald-800/40"
              title="View Public Site"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                <Shield className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white leading-none">Admin Control Center</h1>
                <p className="text-xs text-emerald-400 mt-1">Logged in as {adminUser?.email}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg bg-emerald-900/40 border border-emerald-700/40 text-emerald-200 text-xs font-medium hover:bg-emerald-800/40 transition-colors"
            >
              View Live Website ↗
            </Link>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-800/50 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-grow">
        
        {/* Global Feedback Banner */}
        {feedback && (
          <div className={`mb-6 p-4 rounded-2xl border text-sm flex items-center gap-3 animate-in fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-700 text-emerald-200'
              : 'bg-red-950/90 border-red-800 text-red-200'
          }`}>
            {feedback.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
            <span className="font-medium">{feedback.message}</span>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex flex-wrap gap-3 mb-8 border-b border-emerald-900/40 pb-4">
          <button
            onClick={() => setActiveTab('prayer')}
            className={`px-5 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'prayer'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-emerald-950/60 text-slate-300 hover:bg-emerald-900/60 border border-emerald-800/40'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>1. Update Prayer Times</span>
          </button>

          <button
            onClick={() => setActiveTab('notices')}
            className={`px-5 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'notices'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-emerald-950/60 text-slate-300 hover:bg-emerald-900/60 border border-emerald-800/40'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>2. Manage Noticeboard</span>
          </button>

          <button
            onClick={() => setActiveTab('media')}
            className={`px-5 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all ${
              activeTab === 'media'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-emerald-950/60 text-slate-300 hover:bg-emerald-900/60 border border-emerald-800/40'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>3. Update Fajr Media Link</span>
          </button>
        </div>

        {/* TAB 1: PRAYER TIMES MANAGER */}
        {activeTab === 'prayer' && (
          <div className="p-8 rounded-3xl glass-panel border border-amber-500/30 shadow-2xl bg-slate-900">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-emerald-900/40 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Clock className="w-6 h-6 text-amber-400" />
                  Prayer Times Manager
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Updates save directly to the database. The public timetable automatically rolls forward month by month.
                </p>
              </div>

              {/* Mode Switcher: Single Day vs Batch Month */}
              <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-emerald-900/60">
                <button
                  onClick={() => setMode('single')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    mode === 'single' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Specific Day
                </button>
                <button
                  onClick={() => setMode('batch')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    mode === 'batch' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Batch Entire Month
                </button>
              </div>
            </div>

            {/* Mode A: Single Day Form */}
            {mode === 'single' ? (
              <form onSubmit={handleSavePrayerTimes} className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Select Date:</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-4 py-2 rounded-xl bg-slate-950 border border-emerald-700/60 text-amber-300 font-mono text-xs font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                  {/* Fajr */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider">Fajr Iqamah</label>
                    <input
                      type="time"
                      required
                      value={prayerForm.fajr}
                      onChange={(e) => setPrayerForm({ ...prayerForm, fajr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Dhuhr */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">Dhuhr Iqamah</label>
                    <input
                      type="time"
                      required
                      value={prayerForm.dhuhr}
                      onChange={(e) => setPrayerForm({ ...prayerForm, dhuhr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Asr */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider">Asr Iqamah</label>
                    <input
                      type="time"
                      required
                      value={prayerForm.asr}
                      onChange={(e) => setPrayerForm({ ...prayerForm, asr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Maghrib */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wider">Maghrib Iqamah</label>
                    <input
                      type="time"
                      required
                      value={prayerForm.maghrib}
                      onChange={(e) => setPrayerForm({ ...prayerForm, maghrib: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Isha */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-indigo-300 uppercase tracking-wider">Isha Iqamah</label>
                    <input
                      type="time"
                      required
                      value={prayerForm.isha}
                      onChange={(e) => setPrayerForm({ ...prayerForm, isha: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-emerald-900/40 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPrayer}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-950/50 flex items-center gap-2 border border-amber-400/40"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingPrayer ? 'Saving...' : `Save ${selectedDate} Prayer Times`}</span>
                  </button>
                </div>
              </form>
            ) : (
              /* Mode B: Batch Set Entire Month Form */
              <form onSubmit={handleSaveBatchMonth} className="space-y-6">
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs mb-6">
                  💡 <strong>Batch Month Fill:</strong> Quickly set or update prayer times for all days in a target month (e.g. September, Ramadan, etc.) at once.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Year</label>
                    <input
                      type="number"
                      value={batchYear}
                      onChange={(e) => setBatchYear(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-emerald-700/60 text-amber-300 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Month (01-12)</label>
                    <select
                      value={batchMonth}
                      onChange={(e) => setBatchMonth(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-emerald-700/60 text-amber-300 font-mono text-sm"
                    >
                      <option value="01">January (01)</option>
                      <option value="02">February (02)</option>
                      <option value="03">March (03)</option>
                      <option value="04">April (04)</option>
                      <option value="05">May (05)</option>
                      <option value="06">June (06)</option>
                      <option value="07">July (07)</option>
                      <option value="08">August (08)</option>
                      <option value="09">September (09)</option>
                      <option value="10">October (10)</option>
                      <option value="11">November (11)</option>
                      <option value="12">December (12)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                  {/* Fajr */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider">Fajr Iqamah</label>
                    <input
                      type="time"
                      required
                      value={batchForm.fajr}
                      onChange={(e) => setBatchForm({ ...batchForm, fajr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Dhuhr */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">Dhuhr Iqamah</label>
                    <input
                      type="time"
                      required
                      value={batchForm.dhuhr}
                      onChange={(e) => setBatchForm({ ...batchForm, dhuhr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Asr */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider">Asr Iqamah</label>
                    <input
                      type="time"
                      required
                      value={batchForm.asr}
                      onChange={(e) => setBatchForm({ ...batchForm, asr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Maghrib */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wider">Maghrib Iqamah</label>
                    <input
                      type="time"
                      required
                      value={batchForm.maghrib}
                      onChange={(e) => setBatchForm({ ...batchForm, maghrib: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                  {/* Isha */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60 space-y-2">
                    <label className="block text-xs font-bold text-indigo-300 uppercase tracking-wider">Isha Iqamah</label>
                    <input
                      type="time"
                      required
                      value={batchForm.isha}
                      onChange={(e) => setBatchForm({ ...batchForm, isha: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-800 text-amber-300 font-mono font-bold text-lg text-center"
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-emerald-900/40 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingBatch}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-950/50 flex items-center gap-2 border border-amber-400/40"
                  >
                    <Layers className="w-4 h-4" />
                    <span>{savingBatch ? 'Applying to Month...' : `Apply Times to All Days in ${batchYear}-${batchMonth}`}</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        )}

        {/* TAB 2: NOTICEBOARD MANAGER */}
        {activeTab === 'notices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Form Column (5 cols) */}
            <div className="lg:col-span-5 p-6 rounded-3xl glass-panel border border-amber-500/30 bg-slate-900">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                {editingNoticeId ? <Edit3 className="w-5 h-5 text-amber-400" /> : <Plus className="w-5 h-5 text-amber-400" />}
                <span>{editingNoticeId ? 'Edit Notice Post' : 'Post New Notice'}</span>
              </h2>

              <form onSubmit={handleSaveNotice} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Announcement Title
                  </label>
                  <input
                    type="text"
                    required
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    placeholder="e.g. Ramadan Preparation Halaqah"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white text-sm focus:outline-none focus:border-amber-400"
                  >
                    <option value="Announcement">Announcement</option>
                    <option value="Events">Events</option>
                    <option value="Updates">Updates</option>
                    <option value="Facility">Facility Update</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Content
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={noticeForm.content}
                    onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                    placeholder="Write announcement details..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-amber-400"
                  ></textarea>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="pinned"
                    checked={noticeForm.pinned}
                    onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })}
                    className="w-4 h-4 rounded border-emerald-800 text-amber-500 focus:ring-amber-400 bg-slate-950"
                  />
                  <label htmlFor="pinned" className="text-xs font-semibold text-amber-300 cursor-pointer flex items-center gap-1">
                    <Pin className="w-3.5 h-3.5 fill-amber-400" />
                    <span>Pin to top of noticeboard</span>
                  </label>
                </div>

                <div className="pt-4 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingNotice}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-md"
                  >
                    {savingNotice ? 'Saving...' : editingNoticeId ? 'Update Notice' : 'Publish Notice'}
                  </button>

                  {editingNoticeId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoticeId(null);
                        setNoticeForm({ title: '', content: '', category: 'Announcement', pinned: false });
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List Column (7 cols) */}
            <div className="lg:col-span-7 p-6 rounded-3xl glass-panel border border-emerald-900/50 bg-slate-900">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center justify-between">
                <span>Active Database Notices ({noticesList.length})</span>
                <span className="text-xs text-slate-400 font-normal">Click edit or delete</span>
              </h2>

              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {noticesList.map((notice) => (
                  <div
                    key={notice.id}
                    className={`p-4 rounded-2xl bg-slate-950 border flex flex-col justify-between gap-3 ${
                      notice.pinned ? 'border-amber-500/50 bg-emerald-950/40' : 'border-emerald-900/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                          {notice.category}
                        </span>
                        {notice.pinned === 1 && (
                          <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                            <Pin className="w-3 h-3 fill-amber-400" /> Pinned
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-white text-base mb-1">{notice.title}</h3>
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{notice.content}</p>
                    </div>

                    <div className="pt-2 border-t border-emerald-950 flex items-center justify-between text-xs text-slate-500">
                      <span>{new Date(notice.created_at).toLocaleDateString()}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditNoticeClick(notice)}
                          className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 text-xs font-medium flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteNotice(notice.id)}
                          className="px-2.5 py-1 rounded bg-red-950 text-red-300 border border-red-800 hover:bg-red-900 text-xs font-medium flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: FAJR MEDIA MANAGER */}
        {activeTab === 'media' && (
          <div className="p-5 sm:p-8 rounded-3xl glass-panel border border-amber-500/30 shadow-2xl bg-slate-900">
            <div className="mb-6 pb-6 border-b border-emerald-900/40">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Video className="w-6 h-6 text-amber-400" />
                Fajr Recording Manager
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Upload an MP4 file directly from your device, or paste a video URL. Updates instantly for all visitors.
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-emerald-900/60 w-fit mb-8">
              <button
                type="button"
                onClick={() => setUploadMode('file')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                  uploadMode === 'file' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload MP4 File
              </button>
              <button
                type="button"
                onClick={() => setUploadMode('url')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                  uploadMode === 'url' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                Paste Video URL
              </button>
            </div>

            <div className="max-w-3xl space-y-6">
              {/* Shared: Title Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Recording Title
                </label>
                <input
                  type="text"
                  value={mediaForm.title}
                  onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                  placeholder="Daily Fajr Salah — Harold Hill Musallah"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Shared: Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Description / Details
                </label>
                <textarea
                  rows={3}
                  value={mediaForm.description || ''}
                  onChange={(e) => setMediaForm({ ...mediaForm, description: e.target.value })}
                  placeholder="Details about this Fajr recording..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-amber-400"
                ></textarea>
              </div>

              {/* MODE A: Upload MP4 File */}
              {uploadMode === 'file' && (
                <form onSubmit={handleUploadAndSave} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Select MP4 / WebM Video File
                    </label>
                    <div
                      className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${
                        uploadFile ? 'border-amber-500/60 bg-amber-950/20' : 'border-emerald-800/60 hover:border-emerald-600/60 bg-slate-950'
                      }`}
                      onClick={() => document.getElementById('mp4-file-input')?.click()}
                    >
                      <input
                        id="mp4-file-input"
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setUploadFile(file);
                        }}
                      />
                      {uploadFile ? (
                        <div className="space-y-2">
                          <FileVideo className="w-10 h-10 text-amber-400 mx-auto" />
                          <p className="text-white font-semibold text-sm">{uploadFile.name}</p>
                          <p className="text-slate-400 text-xs">{(uploadFile.size / 1024 / 1024).toFixed(1)} MB</p>
                          <button
                            type="button"
                            onClick={(ev) => { ev.stopPropagation(); setUploadFile(null); }}
                            className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 mx-auto mt-1"
                          >
                            <XIcon className="w-3 h-3" /> Remove file
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="w-10 h-10 text-emerald-700 mx-auto" />
                          <p className="text-slate-300 font-semibold text-sm">Click to select MP4 file</p>
                          <p className="text-slate-400 text-xs">Direct API upload: Max 4.5MB per file (Vercel serverless limit)</p>
                          <p className="text-amber-400/80 text-[11px]">💡 For larger videos (e.g. 20MB+), use <strong>"Paste Video URL"</strong> with Google Drive or Dropbox link!</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Already uploaded URL indicator */}
                  {mediaForm.video_url && mediaForm.is_uploaded_file === 1 && (
                    <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-700/40 text-xs text-emerald-300 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Current recording: <code className="text-amber-300">{mediaForm.video_url}</code></span>
                    </div>
                  )}

                  {uploadProgress && (
                    <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-700/40 text-xs text-amber-300 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{uploadProgress}</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-emerald-900/40 flex justify-end">
                    <button
                      type="submit"
                      disabled={uploadingFile || !uploadFile}
                      className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-950/50 flex items-center gap-2 border border-amber-400/40 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{uploadingFile ? 'Uploading & Saving...' : 'Upload & Set as Current Recording'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* MODE B: Paste URL */}
              {uploadMode === 'url' && (
                <form onSubmit={handleSaveMedia} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Video / Embed URL
                    </label>
                    <input
                      type="text"
                      required
                      value={mediaForm.video_url}
                      onChange={(e) => setMediaForm({ ...mediaForm, video_url: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=... or https://example.com/fajr.mp4"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-900/60 text-amber-300 font-mono text-sm placeholder-slate-600 focus:outline-none focus:border-amber-400"
                    />
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Auto-formats YouTube, Google Drive share links (<code className="text-amber-300">drive.google.com/...</code>), Dropbox links (<code className="text-amber-300">dropbox.com/...</code>), or direct MP4 video URLs.
                    </p>
                  </div>

                  {mediaForm.video_url && (
                    <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/60">
                      <p className="text-xs font-bold text-amber-400 mb-3">Video Preview:</p>
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-black max-w-lg">
                        {(() => {
                          const previewUrl = formatVideoUrl(mediaForm.video_url);
                          const isDirect = previewUrl.endsWith('.mp4') || previewUrl.endsWith('.webm') || previewUrl.endsWith('.mov') || previewUrl.startsWith('/uploads/') || previewUrl.startsWith('/api/uploads/');
                          return isDirect ? (
                            <video src={previewUrl} controls className="w-full h-full" />
                          ) : (
                            <iframe src={previewUrl} className="w-full h-full" allowFullScreen></iframe>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-emerald-900/40 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingMedia}
                      className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-950/50 flex items-center gap-2 border border-amber-400/40"
                    >
                      <Save className="w-4 h-4" />
                      <span>{savingMedia ? 'Saving URL...' : 'Save Video URL to Database'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
