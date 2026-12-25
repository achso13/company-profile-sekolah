import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Compass, GraduationCap, Shield, Target } from 'lucide-react';
import { AnimatedCounter } from '../../components/public/AnimatedCounter';
import { PageHeader } from '../../components/public/PageHeader';
import { useSettings } from '../../context/SettingsContext';

export const AboutPage: React.FC = () => {
  const { settings } = useSettings();

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Profil Lembaga"
        title={`Tentang ${settings.school_name}`}
        subtitle={settings.tagline}
        breadcrumb="Tentang Sekolah"
      />

      {/* History & Identity */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                Sejarah & Dedikasi
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Mengabdi untuk Pendidikan Berkualitas Sejak {settings.founded_year}
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600 whitespace-pre-line">
                {settings.about_history}
              </div>

              {settings.core_values && settings.core_values.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                    Nilai-Nilai Inti Sekolah
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {settings.core_values.map((val, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-ivory p-4"
                      >
                        <Shield className="h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
                        <span className="text-sm font-semibold text-navy-900">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-navy-900 p-8 text-white shadow-soft">
                <div className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 px-3.5 py-1 text-xs font-bold text-gold-300">
                  <Award className="h-4 w-4" />
                  {settings.accreditation}
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold">Sekilas Fakta Sekolah</h3>
                <div className="mt-6 grid grid-cols-2 gap-5">
                  <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                    <div className="font-display text-3xl font-bold text-gold-300">
                      <AnimatedCounter value={settings.founded_year || 1988} format={false} />
                    </div>
                    <div className="mt-1 text-xs text-navy-200">Tahun Berdiri</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                    <div className="font-display text-3xl font-bold text-gold-300">
                      <AnimatedCounter value={settings.stats_students || 0} suffix="+" />
                    </div>
                    <div className="mt-1 text-xs text-navy-200">Siswa Aktif</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                    <div className="font-display text-3xl font-bold text-gold-300">
                      <AnimatedCounter value={settings.stats_teachers || 0} suffix="+" />
                    </div>
                    <div className="mt-1 text-xs text-navy-200">Guru & Tenaga Kependidikan</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                    <div className="font-display text-3xl font-bold text-gold-300">
                      <AnimatedCounter value={settings.stats_alumni || 0} suffix="+" />
                    </div>
                    <div className="mt-1 text-xs text-navy-200">Alumni Tersebar</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 md:py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
              Arah & Tujuan
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Visi & Misi Sekolah
            </h2>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl bg-navy-900 p-8 text-white shadow-soft flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500/20 text-gold-300">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-gold-300">Visi</h3>
                <p className="mt-4 font-display text-xl leading-relaxed text-white">
                  “{settings.vision}”
                </p>
              </div>
              <div className="mt-8 border-t border-white/10 pt-4 text-xs text-navy-200">
                Pedoman mutu dan karakter seluruh sivitas akademika {settings.school_name}.
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                  <Target className="h-6 w-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-navy-900">Misi</h3>
              </div>
              <ul className="mt-6 space-y-4">
                {(settings.missions || []).map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-3.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
                    <span className="text-base leading-relaxed text-slate-700">{mission}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Principal Message */}
      <section className="py-16 md:py-20 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 md:p-12">
            <div className="flex flex-col gap-8 md:flex-row md:items-start">
              <div className="shrink-0 text-center md:w-52">
                <div className="mx-auto h-52 w-44 overflow-hidden rounded-2xl bg-navy-100 shadow-card">
                  {settings.principal_photo_url ? (
                    <img
                      src={settings.principal_photo_url}
                      alt={settings.principal_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-navy-800 text-gold-300">
                      <GraduationCap className="h-14 w-14" />
                    </div>
                  )}
                </div>
                <div className="mt-3 font-display text-base font-bold text-navy-900">
                  {settings.principal_name}
                </div>
                <div className="text-xs text-gold-700 font-semibold">{settings.principal_title}</div>
              </div>

              <div className="flex-1">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                  Sambutan Pimpinan
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-navy-900">
                  Pesan Kepala Sekolah
                </h3>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 whitespace-pre-line sm:text-base">
                  {settings.principal_message}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/struktur-organisasi"
                    className="rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
                  >
                    Lihat Struktur Organisasi
                  </Link>
                  <Link
                    to="/fasilitas"
                    className="rounded-lg border border-navy-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 hover:border-navy-400"
                  >
                    Fasilitas & Akademik
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
