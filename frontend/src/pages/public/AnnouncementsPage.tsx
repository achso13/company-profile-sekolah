import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Download, MapPin, Megaphone, Pin } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { Announcement } from '../../types';
import { formatDateID } from '../../utils/format';

export const AnnouncementsPage: React.FC = () => {
  const [items, setItems] = useState<Announcement[]>([]);
  const [filter, setFilter] = useState<'all' | 'pengumuman' | 'agenda'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadItems = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<Announcement[]>('/public/announcements', {
        params: filter === 'all' ? {} : { type: filter },
      })
      .then((res) => setItems(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Informasi Resmi"
        title="Pengumuman & Agenda Sekolah"
        subtitle="Edaran resmi sekolah, jadwal akademik, agenda kegiatan siswa, serta informasi penting bagi orang tua dan peserta didik."
        breadcrumb="Pengumuman & Agenda"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'Semua Informasi' },
              { key: 'pengumuman', label: 'Pengumuman Resmi' },
              { key: 'agenda', label: 'Agenda & Jadwal' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key as 'all' | 'pengumuman' | 'agenda')}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  filter === tab.key
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-5">
            {error ? (
              <ErrorNotice title="Pengumuman dan agenda gagal dimuat" onRetry={loadItems} />
            ) : loading ? (
              [1, 2, 3].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100" />)
            ) : items.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 py-16 text-center text-slate-500">
                Belum ada pengumuman atau agenda yang dipublikasikan.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-6 shadow-card transition hover:shadow-soft ${
                    item.is_pinned ? 'border-gold-300 bg-ivory/70' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold uppercase ${
                          item.type === 'agenda'
                            ? 'bg-navy-900 text-white'
                            : 'bg-gold-400 text-navy-950'
                        }`}
                      >
                        {item.type === 'agenda' ? (
                          <Calendar className="h-3.5 w-3.5" />
                        ) : (
                          <Megaphone className="h-3.5 w-3.5" />
                        )}
                        {item.type}
                      </span>
                      {item.is_pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-800">
                          <Pin className="h-3 w-3" /> Disematkan
                        </span>
                      )}
                    </div>
                    {item.event_date && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800">
                        <Calendar className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />
                        <span>{formatDateID(item.event_date)}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-navy-900 sm:text-2xl">
                    {item.title}
                  </h3>
                  {item.summary && (
                    <p className="mt-2 text-sm font-medium text-slate-700">{item.summary}</p>
                  )}
                  {item.content && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {item.content}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/70 pt-4 text-xs text-slate-500">
                    {item.location ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-gold-600" />
                        {item.location}
                      </span>
                    ) : (
                      <span />
                    )}
                    {item.attachment_url && (
                      <a
                        href={item.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-900"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Unduh Lampiran
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
