import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Eye,
  GraduationCap,
  Megaphone,
  Pin,
  Quote,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { HeroSliderSection } from '../../components/public/HeroSliderSection';
import { useSettings } from '../../context/SettingsContext';
import type { HomePayload } from '../../types';
import { formatDateID, formatNumber } from '../../utils/format';

export const HomePage: React.FC = () => {
  const { settings: fallbackSettings } = useSettings();
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<HomePayload>('/public/home')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const settings = data?.settings || fallbackSettings;
  const sliders = data?.sliders || [];
  const latestNews = data?.latest_news || [];
  const announcements = data?.announcements || [];
  const achievements = data?.achievements || [];
  const facilities = data?.facilities || [];
  const gallery = data?.gallery || [];
  const ppdb = data?.ppdb;

  return (
    <div className="bg-white">
      {/* Hero Slider */}
      {loading && sliders.length === 0 ? (
        <div className="h-[580px] w-full animate-pulse bg-navy-900" />
      ) : (
        <HeroSliderSection sliders={sliders} />
      )}

      {/* Floating Stats Ribbon */}
      <section className="relative z-30 mx-auto -mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft md:grid-cols-4 md:divide-x md:divide-slate-100 md:gap-0">
          {[
            { icon: Users, label: 'Peserta Didik Aktif', value: `${formatNumber(settings.stats_students)}+` },
            { icon: BookOpen, label: 'Pendidik & Staf', value: `${formatNumber(settings.stats_teachers)}+` },
            { icon: GraduationCap, label: 'Lulusan & Alumni', value: `${formatNumber(settings.stats_alumni)}+` },
            { icon: Trophy, label: 'Prestasi Diraih', value: `${formatNumber(settings.stats_achievements)}+` },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3.5 md:justify-center md:px-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="font-serif text-2xl font-bold text-navy-900 sm:text-3xl">
                  {stat.value}
                </div>
                <div className="text-xs font-medium text-slate-500">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Principal Welcome Section */}
      <section className="py-20 bg-ivory/70 mt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -left-4 -top-4 h-full w-full rounded-2xl border-2 border-gold-300/70" />
                <div className="relative overflow-hidden rounded-2xl bg-navy-100 shadow-soft aspect-[4/5]">
                  {settings.principal_photo_url ? (
                    <img
                      src={settings.principal_photo_url}
                      alt={settings.principal_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-navy-800 text-gold-300">
                      <GraduationCap className="h-20 w-20" />
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-5 right-4 left-4 rounded-xl bg-navy-900 p-4 text-white shadow-lg">
                  <div className="font-serif text-base font-bold text-white">
                    {settings.principal_name}
                  </div>
                  <div className="text-xs text-gold-300">{settings.principal_title}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 pt-4 lg:pt-0">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-600">
                <Quote className="h-4 w-4" />
                Sambutan Kepala Sekolah
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
                Membangun Generasi Unggul & Berkarakter
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600 whitespace-pre-line">
                {settings.principal_message ||
                  'Selamat datang di portal resmi sekolah kami. Kami berkomitmen memberikan pendidikan menengah atas terbaik yang memadukan keunggulan akademik dan karakter mulia.'}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/tentang"
                  className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
                >
                  Tentang & Visi Misi
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/struktur-organisasi"
                  className="inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-6 py-3 text-sm font-semibold text-navy-900 transition hover:border-navy-400"
                >
                  Struktur Organisasi
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Programs & Facilities */}
      {facilities.length > 0 && (
        <section className="py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                  Akademik & Kampus
                </span>
                <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
                  Program Unggulan & Fasilitas Modern
                </h2>
              </div>
              <Link
                to="/fasilitas"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-gold-600"
              >
                Lihat Semua Fasilitas <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {facilities.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className="relative h-48 overflow-hidden bg-navy-100">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                        item.type === 'program_akademik'
                          ? 'bg-gold-500 text-white'
                          : 'bg-navy-900/90 text-gold-200'
                      }`}
                    >
                      {item.type === 'program_akademik' ? 'Program Akademik' : 'Fasilitas'}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="font-serif text-xl font-bold text-navy-900 group-hover:text-gold-600 transition">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* News & Announcements Split Section */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Berita Terbaru (8 cols) */}
            <div className="lg:col-span-8">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                    Warta Sekolah
                  </span>
                  <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900">
                    Berita & Liputan Terbaru
                  </h2>
                </div>
                <Link
                  to="/berita"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-gold-600"
                >
                  Semua Berita <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {latestNews.map((post) => (
                  <Link
                    key={post.id}
                    to={`/berita/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
                  >
                    <div className="relative h-48 overflow-hidden bg-navy-100">
                      <img
                        src={
                          post.cover_url ||
                          'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80'
                        }
                        alt={post.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-md bg-navy-900/90 px-2.5 py-1 text-xs font-semibold text-gold-300">
                        {post.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDateID(post.published_at || post.created_at)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {post.views}
                        </span>
                      </div>
                      <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy-900 group-hover:text-gold-600 transition line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-navy-800 group-hover:text-gold-600">
                        Baca Selengkapnya <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Papan Pengumuman & Agenda (4 cols) */}
            <div className="lg:col-span-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                    Info Resmi
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900">
                    Pengumuman & Agenda
                  </h2>
                </div>
                <Link
                  to="/pengumuman"
                  className="text-xs font-bold uppercase tracking-wider text-navy-800 hover:text-gold-600"
                >
                  Semua
                </Link>
              </div>

              <div className="mt-8 space-y-4">
                {announcements.map((item) => (
                  <Link
                    key={item.id}
                    to="/pengumuman"
                    className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-gold-400 hover:shadow-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          item.type === 'agenda'
                            ? 'bg-navy-50 text-navy-800'
                            : 'bg-gold-50 text-gold-700'
                        }`}
                      >
                        {item.type === 'agenda' ? (
                          <Calendar className="h-3 w-3" />
                        ) : (
                          <Megaphone className="h-3 w-3" />
                        )}
                        {item.type}
                      </span>
                      {item.is_pinned && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-600">
                          <Pin className="h-3 w-3" /> Penting
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-semibold text-navy-900 line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{item.summary}</p>
                    {item.event_date && (
                      <div className="mt-2.5 text-xs font-medium text-navy-700">
                        📅 {formatDateID(item.event_date)}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prestasi Unggulan */}
      {achievements.length > 0 && (
        <section className="py-20 bg-navy-900 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-300">
                  <Sparkles className="h-4 w-4" />
                  Hall of Fame
                </span>
                <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
                  Prestasi Membanggakan Siswa
                </h2>
              </div>
              <Link
                to="/prestasi"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200"
              >
                Jelajahi Semua Prestasi <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-navy-800/70 backdrop-blur-sm transition hover:border-gold-400/50"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={ach.image_url}
                      alt={ach.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-white">
                      <Award className="h-3.5 w-3.5" />
                      {ach.rank}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-navy-950/80 px-2.5 py-1 text-xs font-semibold text-gold-200">
                      {ach.level} • {ach.year}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                      {ach.category}
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-bold text-white">
                      {ach.title}
                    </h3>
                    <div className="mt-2 text-sm font-medium text-navy-100">{ach.student_name}</div>
                    <p className="mt-2 text-xs leading-relaxed text-navy-200/85 line-clamp-2">
                      {ach.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery Preview */}
      {gallery.length > 0 && (
        <section className="py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                  Dokumentasi Kampus
                </span>
                <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
                  Galeri Kegiatan Sekolah
                </h2>
              </div>
              <Link
                to="/galeri"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-gold-600"
              >
                Lihat Galeri Lengkap <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
              {gallery.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to="/galeri"
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-100"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-900/20 to-transparent opacity-90 transition group-hover:opacity-100" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gold-300">
                      {item.category}
                    </span>
                    <div className="text-sm font-semibold line-clamp-1">{item.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PPDB CTA Banner */}
      <section className="pb-20 pt-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-8 sm:p-12 lg:p-16 text-white shadow-soft">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold-500/20 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 border border-gold-400/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold-300">
                  {ppdb?.is_open ? 'Pendaftaran Dibuka' : 'Informasi PPDB'} • TA {ppdb?.academic_year || '2026/2027'}
                </span>
                <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
                  Siap Menjadi Bagian dari {settings.school_name}?
                </h2>
                <p className="mt-3 text-base text-navy-100/90">
                  Pelajari alur pendaftaran, jadwal seleksi, jalur prestasi & beasiswa, serta persyaratan lengkap Penerimaan Peserta Didik Baru.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  to="/ppdb"
                  className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-gold-600"
                >
                  Lihat Info PPDB
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/kontak"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Hubungi Panitia
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
