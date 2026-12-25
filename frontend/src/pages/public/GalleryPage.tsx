import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { GalleryItem } from '../../types';
import { formatDateID } from '../../utils/format';

export const GalleryPage: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [category, setCategory] = useState('Semua');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadGallery = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<GalleryItem[]>('/public/gallery')
      .then((res) => setItems(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const categories = useMemo(() => {
    const s = new Set<string>();
    items.forEach((i) => i.category && s.add(i.category));
    return ['Semua', ...Array.from(s)];
  }, [items]);

  const filtered = useMemo(
    () => (category === 'Semua' ? items : items.filter((i) => i.category === category)),
    [items, category]
  );

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        setLightboxIdx((prev) => (prev !== null ? (prev + 1) % filtered.length : null));
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        setLightboxIdx((prev) =>
          prev !== null ? (prev - 1 + filtered.length) % filtered.length : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Dokumentasi Visual"
        title="Galeri Kegiatan Sekolah"
        subtitle="Momen terbaik kehidupan kampus, pembelajaran di laboratorium, prestasi, serta semarak kegiatan siswa."
        breadcrumb="Galeri"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setLightboxIdx(null);
                }}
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
              <ErrorNotice title="Galeri kegiatan gagal dimuat" onRetry={loadGallery} />
            </div>
          ) : loading ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-900 text-left shadow-card"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-900/20 to-transparent" />
                  <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/75 text-white opacity-0 transition group-hover:opacity-100">
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gold-300">
                      {item.category}
                    </span>
                    <h3 className="mt-0.5 font-display text-base font-bold leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    {item.event_date && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-navy-200">
                        <Calendar className="h-3 w-3" />
                        {formatDateID(item.event_date)}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal (Escape & Arrow keys supported, solid backdrop) */}
      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup galeri"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Foto sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
                }}
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-gold-400 hover:text-navy-950"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Foto berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % filtered.length);
                }}
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-gold-400 hover:text-navy-950"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full overflow-hidden rounded-2xl bg-navy-900 shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeItem.image_url}
              alt={activeItem.title}
              className="max-h-[70vh] w-full object-contain bg-black"
            />
            <div className="p-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gold-300">
                  {activeItem.category}
                </span>
                {activeItem.event_date && (
                  <span className="text-xs text-navy-200">{formatDateID(activeItem.event_date)}</span>
                )}
              </div>
              <h3 className="mt-1 font-display text-xl font-bold">{activeItem.title}</h3>
              {activeItem.description && (
                <p className="mt-1.5 text-sm text-navy-100/90">{activeItem.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
