import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { PublicLayout } from './components/public/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { OrgChartPage } from './pages/public/OrgChartPage';
import { NewsListPage } from './pages/public/NewsListPage';
import { NewsDetailPage } from './pages/public/NewsDetailPage';
import { AnnouncementsPage } from './pages/public/AnnouncementsPage';
import { AchievementsPage } from './pages/public/AchievementsPage';
import { ExtracurricularsPage } from './pages/public/ExtracurricularsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { FacilitiesPage } from './pages/public/FacilitiesPage';
import { PPDBPage } from './pages/public/PPDBPage';
import { ContactPage } from './pages/public/ContactPage';

// Lazy-load Ant Design CMS Admin bundle so public visitors keep a lightweight bundle
const AdminRoutes = lazy(() => import('./pages/admin/AdminRoutes'));

const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-2xl px-4 py-28 text-center">
    <span className="text-xs font-bold uppercase tracking-widest text-gold-600">Error 404</span>
    <h1 className="mt-2 font-display text-4xl font-bold text-navy-900">Halaman Tidak Ditemukan</h1>
    <p className="mt-3 text-slate-600">
      Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
    </p>
    <Link
      to="/"
      className="mt-6 inline-block rounded-xl bg-navy-800 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-900"
    >
      Kembali ke Beranda
    </Link>
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <Routes>
            {/* Public School Company Profile (Tailwind CSS) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/tentang" element={<AboutPage />} />
              <Route path="/struktur-organisasi" element={<OrgChartPage />} />
              <Route path="/berita" element={<NewsListPage />} />
              <Route path="/berita/:slug" element={<NewsDetailPage />} />
              <Route path="/pengumuman" element={<AnnouncementsPage />} />
              <Route path="/prestasi" element={<AchievementsPage />} />
              <Route path="/ekstrakurikuler" element={<ExtracurricularsPage />} />
              <Route path="/galeri" element={<GalleryPage />} />
              <Route path="/fasilitas" element={<FacilitiesPage />} />
              <Route path="/ppdb" element={<PPDBPage />} />
              <Route path="/kontak" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Lazy-loaded CMS Admin Panel (Ant Design) */}
            <Route
              path="/admin/*"
              element={
                <Suspense
                  fallback={
                    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-navy-800">
                      Memuat Portal CMS Admin...
                    </div>
                  }
                >
                  <AdminRoutes />
                </Suspense>
              }
            />
          </Routes>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
