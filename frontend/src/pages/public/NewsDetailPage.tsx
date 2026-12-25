import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye, Tag, User } from 'lucide-react';
import api from '../../services/api';
import type { NewsPost } from '../../types';
import { formatDateID } from '../../utils/format';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<NewsPost | null>(null);
  const [related, setRelated] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    api
      .get<{ post: NewsPost; related: NewsPost[] }>(`/public/news/${slug}`)
      .then((res) => {
        setPost(res.data.post);
        setRelated(res.data.related || []);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <div className="h-8 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-12 w-full animate-pulse rounded bg-slate-200" />
        <div className="mt-8 h-96 w-full animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-900">Artikel Tidak Ditemukan</h1>
        <p className="mt-3 text-slate-600">Berita yang Anda cari mungkin telah dihapus atau belum dipublikasikan.</p>
        <Link
          to="/berita"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Berita
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white py-12 md:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-gold-600"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Berita
        </Link>

        <div className="mt-6">
          <span className="inline-block rounded-full bg-gold-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gold-700 border border-gold-200">
            {post.category}
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl lg:text-[42px]">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-5 border-y border-slate-200 py-3.5 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-gold-600" />
              {post.author_name || 'Tim Redaksi'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-gold-600" />
              {formatDateID(post.published_at || post.created_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-gold-600" />
              {post.views} kali dibaca
            </span>
          </div>
        </div>

        {post.cover_url && (
          <div className="mt-8 overflow-hidden rounded-2xl bg-navy-100 shadow-card">
            <img src={post.cover_url} alt={post.title} className="max-h-[480px] w-full object-cover" />
          </div>
        )}

        <div
          className="prose prose-slate prose-lg mt-10 max-w-none prose-headings:font-display prose-headings:text-navy-900 prose-a:text-navy-700 prose-blockquote:border-gold-500 prose-blockquote:text-slate-600"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.tags && post.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6">
            <Tag className="h-4 w-4 text-slate-400" />
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Related News */}
      {related.length > 0 && (
        <div className="mx-auto mt-16 max-w-7xl border-t border-slate-200 px-4 pt-14 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">Berita Lainnya</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/berita/${item.slug}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-card"
              >
                <div className="h-40 overflow-hidden bg-navy-100">
                  <img
                    src={item.cover_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">
                    {formatDateID(item.published_at || item.created_at)}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-navy-900 group-hover:text-gold-600 line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
