import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Medal, Trophy } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { Achievement } from '../../types';

const LEVELS = ['Semua', 'Internasional', 'Nasional', 'Provinsi', 'Kabupaten/Kota'];

export const AchievementsPage: React.FC = () => {
  const [items, setItems] = useState<Achievement[]>([]);
  const [category, setCategory] = useState('Semua');
  const [level, setLevel] = useState('Semua');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadAchievements = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<Achievement[]>('/public/achievements')
      .then((res) => setItems(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const categories = useMemo(() => {
    const s = new Set<string>();
    items.forEach((i) => i.category && s.add(i.category));
    return ['Semua', ...Array.from(s)];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchCat = category === 'Semua' || item.category === category;
      const matchLvl = level === 'Semua' || item.level === level;
      return matchCat && matchLvl;
    });
  }, [items, category, level]);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Hall of Fame"
        title="Prestasi Siswa & Sekolah"
        subtitle="Deretan pencapaian peserta didik di bidang akademik, riset sains, debat, seni budaya, olahraga, dan keagamaan."
        breadcrumb="Prestasi"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-ivory p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-bold uppercase tracking-wider text-navy-700">
                Kategori:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-navy-800 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-navy-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-bold uppercase tracking-wider text-navy-700">
                Tingkat:
              </span>
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    level === lvl
                      ? 'bg-gold-400 text-navy-950'
                      : 'bg-white border border-slate-300 text-slate-700 hover:border-gold-500'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {error ? (
            <div className="mt-10">
              <ErrorNotice title="Data prestasi gagal dimuat" onRetry={loadAchievements} />
            </div>
          ) : loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 py-16 text-center text-slate-500">
              Belum ada data prestasi sesuai filter yang dipilih.
            </div>
          ) : (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((ach) => (
                <div
                  key={ach.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className="relative h-52 overflow-hidden bg-navy-900">
                    {ach.image_url ? (
                      <img
                        src={ach.image_url}
                        alt={ach.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gold-300">
                        <Trophy className="h-16 w-16" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-gold-400 px-3 py-1 text-xs font-bold text-navy-950">
                      <Medal className="h-3.5 w-3.5" aria-hidden="true" />
                      {ach.rank}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-navy-950/85 px-2.5 py-1 text-xs font-semibold text-gold-200">
                      {ach.year}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-navy-900">
                      <Award className="h-3.5 w-3.5 text-gold-600" />
                      Tingkat {ach.level}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="text-xs font-bold uppercase tracking-wider text-gold-700">
                      {ach.category}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-navy-900">
                      {ach.title}
                    </h3>
                    <div className="mt-2 text-sm font-semibold text-navy-700">{ach.student_name}</div>
                    {ach.description && (
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {ach.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
