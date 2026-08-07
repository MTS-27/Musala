import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Local Musalla | Prayer Times & Community Center',
  description: 'Official community hub for local Musalla prayer space. Dynamic prayer schedules, announcements, and daily Fajr recordings.',
  keywords: 'Musalla, Prayer Times, Fajr Salah, Islamic Community, Daily Prayers',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="sacred-gradient-bg text-slate-100 min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
