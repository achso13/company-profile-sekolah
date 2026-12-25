import React, { useEffect, useRef, useState } from 'react';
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
      { label: 'Tentang Sekolah', to: '/tentang', desc: 'Sejarah, visi dan misi, serta sambutan kepala sekolah' },
      { label: 'Struktur Organisasi', to: '/struktur-organisasi', desc: 'Bagan pimpinan dan direktori guru serta staf' },
      { label: 'Fasilitas & Akademik', to: '/fasilitas', desc: 'Kurikulum Merdeka dan sarana prasarana kampus' },
    ],
  },
  {
    label: 'Kesiswaan',
    items: [
      { label: 'Prestasi', to: '/prestasi', desc: 'Kejuaraan akademik, sains, seni, dan olahraga' },
      { label: 'Ekstrakurikuler', to: '/ekstrakurikuler', desc: 'Wadah minat, bakat, dan kepemimpinan siswa' },
      { label: 'Galeri Kegiatan', to: '/galeri', desc: 'Dokumentasi momen dan aktivitas kampus' },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { label: 'Berita Sekolah', to: '/berita', desc: 'Kabar terkini, artikel, dan liputan acara' },
      { label: 'Pengumuman & Agenda', to: '/pengumuman', desc: 'Papan info resmi dan kalender kegiatan' },
    ],
  },
];

export const PublicLayout: React.FC = () => {
  const { settings } = useSettings();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openDropdown) setOpenDropdown(null);
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openDropdown, mobileOpen]);

  const isPathActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const waUrl = buildWhatsappURL(
    settings.whatsapp,
    `Halo ${settings.school_name}, saya ingin bertanya informasi mengenai sekolah.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      {/* Skip to main content link for keyboard users (R-32) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Langsung ke konten utama
      </a>

      {/* Top Institutional Utility Bar */}
      <div className="bg-navy-950 text-xs text-navy-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {settings.accreditation && (
              <span className="inline-flex items-center gap-1.5 font-medium text-gold-300">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                {settings.accreditation}
              </span>
            )}
            {settings.phone && (
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <Phone className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                {settings.phone}
              </span>
            )}
            {settings.email && (
              <span className="hidden items-center gap-1.5 md:inline-flex">
                <Mail className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                {settings.email}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link to="/pengumuman" className="hidden transition hover:text-gold-200 sm:inline-block">
              Pengumuman
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-white/10 px-2.5 py-1 font-medium text-white transition hover:border-gold-400 hover:bg-gold-400 hover:text-navy-950"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Portal CMS
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar (Solid surface, compact height on mobile) */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[76px] lg:px-8">
          {/* Brand Logo */}
          <Link to="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.school_name}
                width={42}
                height={42}
                className="h-9 w-9 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-300 transition group-hover:bg-navy-800 sm:h-10 sm:w-10">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0 leading-tight">
              <div className="truncate font-display text-[14.5px] font-bold text-navy-900 sm:text-lg lg:text-xl">
                {settings.school_name}
              </div>
              <div className="hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-700 sm:block">
                Berdiri {settings.founded_year || 1988} · {settings.accreditation || 'Akreditasi A'}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            <Link
              to="/"
              className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                isPathActive('/')
                  ? 'bg-navy-50 text-navy-900'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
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
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                      groupActive
                        ? 'bg-navy-50 text-navy-900'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                    }`}
                  >
                    {group.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full w-72 pt-2">
                      <div
                        role="menu"
                        className="rounded-xl border border-slate-200 bg-white p-2 shadow-soft"
                      >
                        {group.items.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            role="menuitem"
                            className={`block rounded-lg px-3.5 py-2.5 transition ${
                              isPathActive(item.to)
                                ? 'bg-navy-50 text-navy-900'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="text-sm font-semibold text-navy-900">{item.label}</div>
                            <div className="mt-0.5 text-xs text-slate-600">{item.desc}</div>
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
              className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                isPathActive('/kontak')
                  ? 'bg-navy-50 text-navy-900'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
              }`}
            >
              Kontak
            </Link>

            <Link
              to="/ppdb"
              className="ml-3 inline-flex min-h-[42px] items-center rounded-lg bg-gold-400 px-5 py-2 text-sm font-bold text-navy-950 transition hover:bg-gold-300 active:bg-gold-500"
            >
              Info PPDB
            </Link>
          </nav>

          {/* Mobile Menu Toggle: labeled + >= 44px touch target (R-03, antislop-layoutmobile) */}
          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-navy-900 transition hover:bg-slate-50 sm:gap-2 sm:px-3.5 lg:hidden"
          >
            {mobileOpen ? (
              <>
                <X className="h-5 w-5" aria-hidden="true" />
                <span>Tutup</span>
              </>
            ) : (
              <>
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span>Menu</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Navigasi seluler"
            className="max-h-[78vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 shadow-soft lg:hidden"
          >
            <div className="space-y-1">
              <Link
                to="/"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-navy-900 hover:bg-navy-50"
              >
                Beranda
              </Link>
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="pt-3">
                  <div className="px-3 text-xs font-bold uppercase tracking-[0.12em] text-gold-700">
                    {group.label}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-900"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <Link
                to="/kontak"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-navy-900 hover:bg-navy-50"
              >
                Kontak
              </Link>
              <div className="pt-3">
                <Link
                  to="/ppdb"
                  className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-gold-400 px-4 text-sm font-bold text-navy-950 hover:bg-gold-300"
                >
                  Info & Pendaftaran PPDB
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Institutional Footer (Asymmetric 3-zone structure tailored to school portal, not template 4-col) */}
      <footer className="border-t-2 border-gold-400 bg-navy-950 text-navy-100">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Zone 1: School Identity (5 cols) */}
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold-400/40 bg-navy-900 text-gold-300">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-white">
                    {settings.school_name}
                  </div>
                  <div className="text-xs font-medium text-gold-300">{settings.accreditation}</div>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-navy-200">
                {settings.tagline}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-white/20 bg-navy-900 px-3.5 text-xs font-medium text-white transition hover:border-gold-400 hover:text-gold-300"
                  >
                    Instagram
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-white/20 bg-navy-900 px-3.5 text-xs font-medium text-white transition hover:border-gold-400 hover:text-gold-300"
                  >
                    YouTube
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-white/20 bg-navy-900 px-3.5 text-xs font-medium text-white transition hover:border-gold-400 hover:text-gold-300"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            {/* Zone 2: Direct School Navigation (3 cols) */}
            <div className="lg:col-span-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-gold-300">
                Tautan Utama
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm lg:grid-cols-1">
                <li>
                  <Link to="/tentang" className="transition hover:text-gold-200">
                    Tentang & Visi Misi
                  </Link>
                </li>
                <li>
                  <Link to="/struktur-organisasi" className="transition hover:text-gold-200">
                    Struktur Organisasi
                  </Link>
                </li>
                <li>
                  <Link to="/fasilitas" className="transition hover:text-gold-200">
                    Fasilitas & Akademik
                  </Link>
                </li>
                <li>
                  <Link to="/berita" className="transition hover:text-gold-200">
                    Berita Sekolah
                  </Link>
                </li>
                <li>
                  <Link to="/prestasi" className="transition hover:text-gold-200">
                    Prestasi & Ekskul
                  </Link>
                </li>
                <li>
                  <Link to="/ppdb" className="font-semibold text-gold-300 transition hover:text-gold-200">
                    Informasi PPDB
                  </Link>
                </li>
              </ul>
            </div>

            {/* Zone 3: Campus Contact & Hours (4 cols) */}
            <div className="lg:col-span-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-gold-300">
                Alamat & Layanan Sekolah
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-navy-100">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  <span>{settings.email}</span>
                </li>
                {settings.operational_hours && (
                  <li className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                    <span>{settings.operational_hours}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-navy-200 sm:flex-row">
            <div>
              © {new Date().getFullYear()} {settings.school_name}. Hak Cipta Dilindungi.
            </div>
            <div className="flex items-center gap-5">
              <Link to="/kontak" className="transition hover:text-gold-200">
                Hubungi Kami
              </Link>
              <Link to="/admin" className="transition hover:text-gold-200">
                Login Admin CMS
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA: high-contrast emerald-700 (5.48:1 PASS) */}
      {settings.whatsapp && (
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat WhatsApp Sekolah"
          className="floating-wa-cta fixed bottom-5 right-5 z-40 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:bg-emerald-800 active:bg-emerald-900"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Tanya Sekolah</span>
        </a>
      )}
    </div>
  );
};
