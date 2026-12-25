import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Building2, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { Facility } from '../../types';

export const FacilitiesPage: React.FC = () => {
  const [items, setItems] = useState<Facility[]>([]);
  const [tab, setTab] = useState<'all' | 'program_akademik' | 'fasilitas'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadFacilities = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<Facility[]>('/public/facilities')
      .then((res) => setItems(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadFacilities();
  }, [loadFacilities]);

  const programs = useMemo(() => items.filter((i) => i.type === 'program_akademik'), [items]);
  const facilities = useMemo(() => items.filter((i) => i.type === 'fasilitas'), [items]);

  const renderGrid = (list: Facility[]) => (
    <div className="grid gap-8 md:grid-cols-2">
      {list.map((item) => (
        <div
          key={item.id}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:shadow-soft"
        >
          <div className="relative h-56 overflow-hidden bg-navy-100">
            <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
            <span
              className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold uppercase ${
                item.type === 'program_akademik'
                  ? 'bg-gold-400 text-navy-950'
                  : 'bg-navy-900/95 text-gold-200'
              }`}
            >
              {item.type === 'program_akademik' ? (
                <BookOpen className="h-3.5 w-3.5" />
              ) : (
                <Building2 className="h-3.5 w-3.5" />
              )}
              {item.type === 'program_akademik' ? 'Program Akademik' : 'Fasilitas Kampus'}
            </span>
          </div>
          <div className="p-6 sm:p-7">
            <h3 className="font-display text-2xl font-bold text-navy-900">{item.name}</h3>
            <p className="mt-2 text-sm font-medium text-navy-700">{item.summary}</p>
            {item.description && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.description}</p>
            )}
            {item.highlights && item.highlights.length > 0 && (
              <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                {item.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Akademik & Sarana Prasarana"
        title="Program Akademik & Fasilitas Kampus"
        subtitle="Pembelajaran berbasis Kurikulum Merdeka yang didukung ruang belajar pintar, laboratorium terpadu, dan lingkungan kampus kondusif."
        breadcrumb="Fasilitas & Akademik"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'program_akademik', label: 'Program Akademik' },
              { key: 'fasilitas', label: 'Fasilitas Kampus' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as 'all' | 'program_akademik' | 'fasilitas')}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  tab === t.key
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error ? (
            <div className="mt-10">
              <ErrorNotice title="Data fasilitas dan program gagal dimuat" onRetry={loadFacilities} />
            </div>
          ) : loading ? (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-10 space-y-16">
              {(tab === 'all' || tab === 'program_akademik') && programs.length > 0 && (
                <div>
                  <div className="mb-6">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                      Kurikulum & Pembinaan
                    </span>
                    <h2 className="mt-1 font-display text-3xl font-bold text-navy-900">
                      Program Akademik Unggulan
                    </h2>
                  </div>
                  {renderGrid(programs)}
                </div>
              )}

              {(tab === 'all' || tab === 'fasilitas') && facilities.length > 0 && (
                <div>
                  <div className="mb-6">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                      Infrastruktur Belajar
                    </span>
                    <h2 className="mt-1 font-display text-3xl font-bold text-navy-900">
                      Fasilitas Kampus Modern
                    </h2>
                  </div>
                  {renderGrid(facilities)}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
