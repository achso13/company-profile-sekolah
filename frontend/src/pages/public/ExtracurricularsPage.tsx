import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, MapPin, UserCheck } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { Extracurricular } from '../../types';

export const ExtracurricularsPage: React.FC = () => {
  const [items, setItems] = useState<Extracurricular[]>([]);
  const [category, setCategory] = useState('Semua');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadEkskul = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<Extracurricular[]>('/public/extracurriculars')
      .then((res) => setItems(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadEkskul();
  }, [loadEkskul]);

  const categories = useMemo(() => {
    const s = new Set<string>();
    items.forEach((i) => i.category && s.add(i.category));
    return ['Semua', ...Array.from(s)];
  }, [items]);

  const filtered = useMemo(
    () => (category === 'Semua' ? items : items.filter((i) => i.category === category)),
    [items, category]
  );

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Pengembangan Diri"
        title="Ekstrakurikuler & Organisasi Siswa"
        subtitle="Ruang aktualisasi minat, bakat, riset, kepemimpinan, seni, dan olahraga di luar jam pelajaran kelas."
        breadcrumb="Ekstrakurikuler"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {error ? (
            <div className="mt-10">
              <ErrorNotice title="Daftar ekstrakurikuler gagal dimuat" onRetry={loadEkskul} />
            </div>
          ) : loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className="relative h-52 overflow-hidden bg-navy-100">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-navy-900/90 px-3 py-1 text-xs font-semibold text-gold-300">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-navy-900">{item.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                    <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      {item.coach_name && (
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4 text-gold-600 shrink-0" />
                          <span>Pembina: <strong>{item.coach_name}</strong></span>
                        </div>
                      )}
                      {item.schedule && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gold-600 shrink-0" />
                          <span>{item.schedule}</span>
                        </div>
                      )}
                      {item.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gold-600 shrink-0" />
                          <span>{item.location}</span>
                        </div>
                      )}
                    </div>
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
