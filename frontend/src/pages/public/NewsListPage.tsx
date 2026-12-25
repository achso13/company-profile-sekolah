import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Eye, Search, User } from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { NewsPost } from '../../types';
import { formatDateID } from '../../utils/format';

interface NewsResponse {
  items: NewsPost[];
  total: number;
  page: number;
  limit: number;
  categories: string[];
}

export const NewsListPage: React.FC = () => {
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState('Semua');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const limit = 9;

  const loadNews = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<NewsResponse>('/public/news', {
        params: { category: category === 'Semua' ? '' : category, search, page, limit },
      })
      .then((res) => {
        setPosts(res.data.items || []);
        setTotal(res.data.total || 0);
        if (res.data.categories) setCategories(res.data.categories);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [category, search, page]);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Warta & Artikel"
        title="Berita & Liputan Sekolah"
        subtitle="Ikuti perkembangan terbaru seputar prestasi siswa, kegiatan akademik, program sekolah, dan informasi pendidikan."
        breadcrumb="Berita"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filter & Search Bar */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {['Semua', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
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

            <div className="relative w-full md:w-72">
              <label htmlFor="news-search" className="sr-only">
                Cari berita sekolah
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                id="news-search"
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari berita..."
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-navy-900 transition focus:border-navy-700"
              />
            </div>
          </div>

          {/* Grid */}
          {error ? (
            <div className="mt-10">
              <ErrorNotice title="Daftar berita gagal dimuat" onRetry={loadNews} />
            </div>
          ) : loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 py-16 text-center">
              <p className="text-slate-500">Belum ada berita yang sesuai dengan pencarian Anda.</p>
            </div>
          ) : (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  to={`/berita/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className="relative h-52 overflow-hidden bg-navy-100">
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
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateID(post.published_at || post.created_at)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {post.author_name || 'Redaksi'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {post.views}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold leading-snug text-navy-900 group-hover:text-gold-600 transition line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800 group-hover:text-gold-600">
                      Baca Artikel <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`h-10 w-10 rounded-lg text-sm font-semibold transition ${
                    page === p
                      ? 'bg-navy-800 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
