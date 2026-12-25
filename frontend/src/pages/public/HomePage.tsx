import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  Eye,
  GraduationCap,
  Megaphone,
  Pin,
  Trophy,
} from 'lucide-react';
import api from '../../services/api';
import { AnimatedCounter } from '../../components/public/AnimatedCounter';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { HeroSliderSection } from '../../components/public/HeroSliderSection';
import { useSettings } from '../../context/SettingsContext';
import type { HomePayload } from '../../types';
import { formatDateID } from '../../utils/format';

const FALLBACK_CAMPUS_IMG =
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80';

export const HomePage: React.FC = () => {
  const { settings: fallbackSettings } = useSettings();
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadHome = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<HomePayload>('/public/home')
      .then((res) => setData(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const settings = data?.settings || fallbackSettings;
  const sliders = data?.sliders || [];
  const latestNews = data?.latest_news || [];
  const announcements = data?.announcements || [];
  const achievements = data?.achievements || [];
  const facilities = data?.facilities || [];
  const gallery = data?.gallery || [];
  const ppdb = data?.ppdb;

  const leadFacility = facilities[0];
  const otherFacilities = facilities.slice(1, 5);
  const leadNews = latestNews[0];
  const secondaryNews = latestNews.slice(1, 4);

  return (
    <div className="bg-white">
      {/* 1. Hero Slider */}
      {loading && sliders.length === 0 ? (
        <div
          aria-busy="true"
          aria-label="Memuat sorotan utama sekolah"
          className="flex min-h-[500px] sm:min-h-[560px] lg:min-h-[620px] w-full items-center justify-center bg-navy-950 text-sm text-navy-200"
        >
          Memuat sorotan utama sekolah...
        </div>
      ) : (
        <HeroSliderSection sliders={sliders} />
      )}

      {/* 2. Architectural Institutional Metric Bar (flat ruled band, not floating cards) */}
      <section aria-label="Ringkasan data sekolah" className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 divide-y divide-slate-200 sm:divide-y-0 md:grid-cols-4 md:divide-x">
            {[
              { label: 'Peserta Didik Aktif', value: settings.stats_students || 0 },
              { label: 'Pendidik & Staf', value: settings.stats_teachers || 0 },
              { label: 'Lulusan & Alumni', value: settings.stats_alumni || 0 },
              { label: 'Prestasi Tercatat', value: settings.stats_achievements || 0 },
            ].map((stat) => (
              <div key={stat.label} className="py-6 pr-4 md:px-6 md:py-8 first:md:pl-0">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-bold tabular-nums text-navy-900 sm:text-4xl">
                  <AnimatedCounter value={stat.value} suffix="+" />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {error && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <ErrorNotice
            title="Sebagian konten beranda gagal dimuat"
            onRetry={loadHome}
          />
        </div>
      )}

      {/* 3. Principal Editorial Welcome (Asymmetric Ivory Split) */}
      <section className="bg-ivory py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <div className="mx-auto max-w-xs lg:max-w-none">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-navy-900 aspect-[4/5]">
                  {settings.principal_photo_url ? (
                    <img
                      src={settings.principal_photo_url}
                      alt={settings.principal_name}
                      width={480}
                      height={600}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gold-300">
                      <GraduationCap className="h-20 w-20" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="mt-4 border-l-2 border-gold-500 pl-4">
                  <div className="font-display text-lg font-bold text-navy-900">
                    {settings.principal_name}
                  </div>
                  <div className="text-xs font-semibold text-gold-700">
                    {settings.principal_title}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                <span className="h-px w-8 bg-gold-600" aria-hidden="true" />
                <span>Sambutan Kepala Sekolah</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold leading-snug text-navy-900 sm:text-4xl">
                Membangun Generasi Unggul dan Berkarakter
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700 whitespace-pre-line">
                {settings.principal_message ||
                  'Selamat datang di portal resmi sekolah kami. Kami berkomitmen menghadirkan pendidikan menengah atas yang memadukan keunggulan akademik dan pembinaan karakter.'}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/tentang"
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  Baca Visi & Sejarah Sekolah
                </Link>
                <Link
                  to="/struktur-organisasi"
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-navy-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-navy-50"
                >
                  Lihat Struktur Organisasi
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Academic Programs & Facilities (Asymmetric Lead + Editorial Index) */}
      {leadFacility && (
        <section className="bg-white py-14 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                  <span className="h-px w-8 bg-gold-600" aria-hidden="true" />
                  <span>Akademik & Kampus</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                  Program Unggulan & Fasilitas Belajar
                </h2>
              </div>
              <Link
                to="/fasilitas"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy-900 underline decoration-gold-500 decoration-2 underline-offset-4 transition hover:text-gold-700"
              >
                Semua Program & Fasilitas
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-10 lg:grid-cols-12">
              {/* Featured Lead Item (7 cols) */}
              <div className="lg:col-span-7">
                <Link to="/fasilitas" className="group block">
                  <div className="overflow-hidden rounded-xl bg-navy-100 aspect-[16/10]">
                    <img
                      src={leadFacility.image_url || FALLBACK_CAMPUS_IMG}
                      alt={leadFacility.name}
                      width={800}
                      height={500}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-5">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-gold-700">
                      {leadFacility.type === 'program_akademik'
                        ? 'Program Akademik Utama'
                        : 'Fasilitas Unggulan'}
                    </span>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-navy-900 transition group-hover:text-gold-700 sm:text-3xl">
                      {leadFacility.name}
                    </h3>
                    <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                      {leadFacility.summary}
                    </p>
                  </div>
                </Link>
              </div>

              {/* Supporting Ruled Directory List */}
              <div className="divide-y divide-slate-200 border-t border-slate-200 lg:col-span-5 lg:border-t-0">
                {otherFacilities.map((item, idx) => (
                  <Link
                    key={item.id}
                    to="/fasilitas"
                    className="group flex items-start gap-4 py-5 first:lg:pt-0 transition hover:bg-ivory/70 px-2 -mx-2 rounded-lg"
                  >
                    <span className="font-display text-lg font-bold tabular-nums text-gold-700 pt-0.5">
                      {String(idx + 2).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600">
                        {item.type === 'program_akademik' ? 'Program Akademik' : 'Fasilitas Kampus'}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-navy-900 transition group-hover:text-gold-700">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600 line-clamp-2">
                        {item.summary}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Warta Sekolah & Papan Pengumuman (Editorial Newsroom Split) */}
      <section className="border-y border-slate-200 bg-slate-50 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Berita Terbaru (8 cols: 1 featured horizontal lead + compact list) */}
            <div className="lg:col-span-8">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                    <span className="h-px w-8 bg-gold-600" aria-hidden="true" />
                    <span>Warta Sekolah</span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                    Berita & Liputan Terbaru
                  </h2>
                </div>
                <Link
                  to="/berita"
                  className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-navy-900 underline decoration-gold-500 underline-offset-4 hover:text-gold-700"
                >
                  Semua Berita
                </Link>
              </div>

              {leadNews ? (
                <div className="mt-8 space-y-6">
                  {/* Lead Story */}
                  <Link
                    to={`/berita/${leadNews.slug}`}
                    className="group grid overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-navy-300 md:grid-cols-12"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-navy-100 md:col-span-6 md:aspect-auto">
                      <img
                        src={leadNews.cover_url || FALLBACK_CAMPUS_IMG}
                        alt={leadNews.title}
                        width={700}
                        height={440}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-6 md:col-span-6">
                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-gold-700">
                        {leadNews.category}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-navy-900 transition group-hover:text-gold-700">
                        {leadNews.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {leadNews.excerpt}
                      </p>
                      <div className="mt-4 flex items-center gap-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDateID(leadNews.published_at || leadNews.created_at)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          {leadNews.views}
                        </span>
                      </div>
                    </div>
                  </Link>

                  {/* Secondary Stories Row */}
                  {secondaryNews.length > 0 && (
                    <div className="grid gap-5 sm:grid-cols-3">
                      {secondaryNews.map((post) => (
                        <Link
                          key={post.id}
                          to={`/berita/${post.slug}`}
                          className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-navy-300"
                        >
                          <div className="aspect-[16/10] overflow-hidden bg-navy-100">
                            <img
                              src={post.cover_url || FALLBACK_CAMPUS_IMG}
                              alt={post.title}
                              width={420}
                              height={262}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                          <div className="flex flex-1 flex-col p-4">
                            <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-gold-700">
                              {post.category}
                            </div>
                            <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-navy-900 transition group-hover:text-gold-700 line-clamp-2">
                              {post.title}
                            </h3>
                            <div className="mt-auto pt-3 text-xs text-slate-600">
                              {formatDateID(post.published_at || post.created_at)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                !loading && (
                  <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                    Belum ada artikel berita yang dipublikasikan.
                  </p>
                )
              )}
            </div>

            {/* Papan Pengumuman & Agenda */}
            <aside aria-label="Papan pengumuman dan agenda" className="lg:col-span-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                    <span className="h-px w-8 bg-gold-600" aria-hidden="true" />
                    <span>Info Resmi</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold text-navy-900">
                    Pengumuman & Agenda
                  </h2>
                </div>
                <Link
                  to="/pengumuman"
                  className="inline-flex min-h-[44px] items-center text-xs font-bold uppercase tracking-wider text-navy-900 underline decoration-gold-500 underline-offset-4 hover:text-gold-700"
                >
                  Arsip
                </Link>
              </div>

              <div className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {announcements.length === 0 && !loading ? (
                  <div className="p-5 text-sm text-slate-600">
                    Belum ada pengumuman aktif saat ini.
                  </div>
                ) : (
                  announcements.map((item) => (
                    <Link
                      key={item.id}
                      to="/pengumuman"
                      className="block p-5 transition hover:bg-ivory/70"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            item.type === 'agenda' ? 'text-navy-800' : 'text-gold-700'
                          }`}
                        >
                          {item.type === 'agenda' ? (
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {item.type}
                        </span>
                        {item.is_pinned && (
                          <span className="inline-flex items-center gap-1 text-gold-700">
                            <Pin className="h-3 w-3" aria-hidden="true" />
                            Penting
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-navy-900 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {item.summary}
                      </p>
                      {item.event_date && (
                        <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800">
                          <Calendar className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />
                          <span>{formatDateID(item.event_date)}</span>
                        </div>
                      )}
                    </Link>
                  ))
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 6. Prestasi Unggulan (Deep Navy Institutional Band) */}
      {achievements.length > 0 && (
        <section className="bg-navy-900 py-14 text-white md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-300">
                  <span className="h-px w-8 bg-gold-400" aria-hidden="true" />
                  <span>Catatan Prestasi</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                  Prestasi Membanggakan Siswa
                </h2>
              </div>
              <Link
                to="/prestasi"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-gold-300 underline decoration-gold-400/60 underline-offset-4 hover:text-gold-200"
              >
                Lihat Semua Prestasi
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {achievements.map((ach) => (
                <article
                  key={ach.id}
                  className="overflow-hidden rounded-xl border border-white/15 bg-navy-800 transition hover:border-gold-400/60"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy-950">
                    {ach.image_url ? (
                      <img
                        src={ach.image_url}
                        alt={ach.title}
                        width={600}
                        height={375}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gold-300">
                        <Trophy className="h-12 w-12" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-gold-400 px-2.5 py-1 text-xs font-bold text-navy-950">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {ach.rank}
                    </span>
                    <span className="absolute right-3 top-3 rounded-md bg-navy-950/90 px-2.5 py-1 text-xs font-semibold text-gold-200">
                      {ach.level} · {ach.year}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-300">
                      {ach.category}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                      {ach.title}
                    </h3>
                    <div className="mt-2 text-sm font-medium text-navy-100">{ach.student_name}</div>
                    {ach.description && (
                      <p className="mt-2 text-xs leading-relaxed text-navy-200 line-clamp-2">
                        {ach.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Gallery Preview (Asymmetric Editorial Mosaic: 1 feature tile + companions) */}
      {gallery.length > 0 && (
        <section className="bg-white py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                  <span className="h-px w-8 bg-gold-600" aria-hidden="true" />
                  <span>Dokumentasi Kampus</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                  Galeri Kegiatan Sekolah
                </h2>
              </div>
              <Link
                to="/galeri"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy-900 underline decoration-gold-500 underline-offset-4 hover:text-gold-700"
              >
                Buka Galeri Lengkap
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {gallery.slice(0, 5).map((item, idx) => (
                <Link
                  key={item.id}
                  to="/galeri"
                  className={`group relative overflow-hidden rounded-xl bg-navy-900 ${
                    idx === 0
                      ? 'aspect-[16/10] sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:aspect-auto'
                      : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    width={640}
                    height={480}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-300">
                      {item.category}
                    </span>
                    <div className={`mt-0.5 font-display font-bold ${idx === 0 ? 'text-xl' : 'text-sm'} line-clamp-2`}>
                      {item.title}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. PPDB Institutional CTA Band (Solid Navy with architectural gold border, no radial orb) */}
      <section className="pb-16 pt-2 md:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border-l-4 border-gold-400 bg-navy-900 p-8 text-white sm:p-12 lg:p-14">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-gold-300">
                  {ppdb?.is_open ? 'Pendaftaran Dibuka' : 'Informasi PPDB'} · Tahun Ajaran{' '}
                  {ppdb?.academic_year || '2026/2027'}
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
                  Bergabung Bersama {settings.school_name}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-navy-100">
                  Pelajari jadwal seleksi, kuota rombongan belajar, jalur prestasi dan beasiswa, serta persyaratan pendaftaran peserta didik baru.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  to="/ppdb"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-gold-400 px-7 py-3 text-sm font-bold text-navy-950 transition hover:bg-gold-300"
                >
                  Lihat Panduan PPDB
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/kontak"
                  className="inline-flex min-h-[48px] items-center rounded-lg border border-white/40 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-700"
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
