import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Award,
  ChevronDown,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsappURL } from '../../utils/format';

interface NavGroup {
  label: string;
  items: { label: string; to: string; desc: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Profil',
    items: [
      { label: 'Tentang Sekolah', to: '/tentang', desc: 'Sejarah, visi-misi, & sambutan kepala sekolah' },
      { label: 'Struktur Organisasi', to: '/struktur-organisasi', desc: 'Bagan pimpinan & direktori guru/staf' },
      { label: 'Fasilitas & Akademik', to: '/fasilitas', desc: 'Kurikulum Merdeka & sarana prasarana' },
    ],
  },
  {
    label: 'Kesiswaan',
    items: [
      { label: 'Prestasi', to: '/prestasi', desc: 'Kejuaraan akademik, sains, seni & olahraga' },
      { label: 'Ekstrakurikuler', to: '/ekstrakurikuler', desc: 'Wadah minat, bakat, & kepemimpinan siswa' },
      { label: 'Galeri Kegiatan', to: '/galeri', desc: 'Dokumentasi momen & aktivitas kampus' },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { label: 'Berita Sekolah', to: '/berita', desc: 'Kabar terkini, artikel, & liputan acara' },
      { label: 'Pengumuman & Agenda', to: '/pengumuman', desc: 'Papan info resmi & kalender kegiatan' },
    ],
  },
];

export const PublicLayout: React.FC = () => {
  const { settings } = useSettings();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const isPathActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const waUrl = buildWhatsappURL(
    settings.whatsapp,
    `Halo ${settings.school_name}, saya ingin bertanya informasi mengenai sekolah.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      {/* Top Utility Bar */}
      <div className="bg-navy-950 text-xs text-navy-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {settings.accreditation && (
              <span className="inline-flex items-center gap-1.5 font-medium text-gold-300">
                <Award className="h-3.5 w-3.5" />
                {settings.accreditation}
              </span>
            )}
            {settings.phone && (
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <Phone className="h-3.5 w-3.5 text-gold-400" />
                {settings.phone}
              </span>
            )}
            {settings.email && (
              <span className="hidden items-center gap-1.5 md:inline-flex">
                <Mail className="h-3.5 w-3.5 text-gold-400" />
                {settings.email}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/pengumuman"
              className="hidden transition hover:text-gold-300 sm:inline-block"
            >
              Pengumuman
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-0.5 font-medium text-white transition hover:bg-gold-500"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Portal CMS
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.school_name}
                className="h-11 w-11 rounded-xl object-contain"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-800 text-gold-300 shadow-sm transition group-hover:bg-navy-900">
                <GraduationCap className="h-6 w-6" />
              </div>
            )}
            <div className="leading-tight">
              <div className="font-serif text-lg font-bold text-navy-900 sm:text-xl">
                {settings.school_name}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-gold-600">
                Est. {settings.founded_year || 1988} • {settings.accreditation || 'Akreditasi A'}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              to="/"
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                isPathActive('/')
                  ? 'text-navy-900 bg-navy-50'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
              }`}
            >
              Beranda
            </Link>

            {NAV_GROUPS.map((group) => {
              const groupActive = group.items.some((it) => isPathActive(it.to));
              const isOpen = openDropdown === group.label;
              return (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(group.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                      groupActive
                        ? 'text-navy-900 bg-navy-50'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                    }`}
                  >
                    {group.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2 w-72">
                      <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-soft">
                        {group.items.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`block rounded-lg px-3.5 py-2.5 transition ${
                              isPathActive(item.to)
                                ? 'bg-navy-50 text-navy-900'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="text-sm font-semibold text-navy-900">{item.label}</div>
                            <div className="mt-0.5 text-xs text-slate-500">{item.desc}</div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              to="/kontak"
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                isPathActive('/kontak')
                  ? 'text-navy-900 bg-navy-50'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
              }`}
            >
              Kontak
            </Link>

            <Link
              to="/ppdb"
              className="ml-3 inline-flex items-center gap-1.5 rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-gold-600"
            >
              Info PPDB
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Buka menu navigasi"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-navy-900 lg:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden max-h-[80vh] overflow-y-auto">
            <div className="space-y-1">
              <Link
                to="/"
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-navy-50"
              >
                Beranda
              </Link>
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="pt-2">
                  <div className="px-3 text-xs font-bold uppercase tracking-wider text-gold-600">
                    {group.label}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-900"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <Link
                to="/kontak"
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-navy-50"
              >
                Kontak
              </Link>
              <div className="pt-3">
                <Link
                  to="/ppdb"
                  className="block w-full rounded-lg bg-gold-500 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-gold-600"
                >
                  Info & Pendaftaran PPDB
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-navy-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: Identity */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/20 text-gold-300 border border-gold-400/30">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-white">
                    {settings.school_name}
                  </div>
                  <div className="text-xs text-gold-300">{settings.accreditation}</div>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                {settings.tagline}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-gold-400 hover:text-gold-300"
                  >
                    Instagram
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-gold-400 hover:text-gold-300"
                  >
                    YouTube
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-gold-400 hover:text-gold-300"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            {/* Column 2: Profil */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Profil Sekolah
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/tentang" className="transition hover:text-gold-300">
                    Tentang & Visi Misi
                  </Link>
                </li>
                <li>
                  <Link to="/struktur-organisasi" className="transition hover:text-gold-300">
                    Struktur Organisasi
                  </Link>
                </li>
                <li>
                  <Link to="/fasilitas" className="transition hover:text-gold-300">
                    Fasilitas & Program Akademik
                  </Link>
                </li>
                <li>
                  <Link to="/ppdb" className="transition hover:text-gold-300">
                    Informasi PPDB
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Kesiswaan & Informasi */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Kesiswaan & Informasi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/berita" className="transition hover:text-gold-300">
                    Berita Sekolah
                  </Link>
                </li>
                <li>
                  <Link to="/pengumuman" className="transition hover:text-gold-300">
                    Pengumuman & Agenda
                  </Link>
                </li>
                <li>
                  <Link to="/prestasi" className="transition hover:text-gold-300">
                    Prestasi Siswa
                  </Link>
                </li>
                <li>
                  <Link to="/ekstrakurikuler" className="transition hover:text-gold-300">
                    Ekstrakurikuler
                  </Link>
                </li>
                <li>
                  <Link to="/galeri" className="transition hover:text-gold-300">
                    Galeri Kegiatan
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Kontak Kami
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>{settings.phone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>{settings.email}</span>
                </li>
                {settings.operational_hours && (
                  <li className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <span>{settings.operational_hours}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <div>
              © {new Date().getFullYear()} {settings.school_name}. Hak Cipta Dilindungi.
            </div>
            <div className="flex items-center gap-4">
              <Link to="/kontak" className="hover:text-gold-300">
                Hubungi Kami
              </Link>
              <Link to="/admin" className="hover:text-gold-300">
                Login Admin CMS
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      {settings.whatsapp && (
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat WhatsApp Sekolah"
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/30 transition hover:scale-105 hover:bg-emerald-700"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">Tanya Sekolah</span>
        </a>
      )}
    </div>
  );
};
