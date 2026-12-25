import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  GraduationCap,
  MessageCircle,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { ErrorNotice } from '../../components/public/ErrorNotice';
import { PageHeader } from '../../components/public/PageHeader';
import type { PPDBInfo } from '../../types';
import { buildWhatsappURL } from '../../utils/format';

export const PPDBPage: React.FC = () => {
  const [ppdb, setPpdb] = useState<PPDBInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const loadPpdb = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get<PPDBInfo>('/public/ppdb')
      .then((res) => setPpdb(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadPpdb();
  }, [loadPpdb]);

  if (loading) {
    return (
      <div className="bg-white">
        <PageHeader
          eyebrow="Penerimaan Peserta Didik Baru"
          title="Informasi PPDB"
          breadcrumb="PPDB"
        />
        <div className="mx-auto max-w-5xl px-4 py-20 text-center text-slate-500">
          Memuat informasi PPDB...
        </div>
      </div>
    );
  }

  if (error || !ppdb) {
    return (
      <div className="bg-white">
        <PageHeader
          eyebrow="Penerimaan Peserta Didik Baru"
          title="Informasi PPDB"
          breadcrumb="PPDB"
        />
        <div className="mx-auto max-w-5xl px-4 py-14">
          {error ? (
            <ErrorNotice title="Informasi PPDB gagal dimuat" onRetry={loadPpdb} />
          ) : (
            <div className="text-center text-slate-600">Informasi PPDB belum tersedia saat ini.</div>
          )}
        </div>
      </div>
    );
  }

  const waLink = buildWhatsappURL(
    ppdb.whatsapp_number,
    `Halo Panitia PPDB Tahun Ajaran ${ppdb.academic_year}, saya ingin berkonsultasi mengenai pendaftaran siswa baru.`
  );

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow={`PPDB Tahun Ajaran ${ppdb.academic_year}`}
        title={ppdb.hero_title || `Penerimaan Peserta Didik Baru ${ppdb.academic_year}`}
        subtitle={ppdb.hero_subtitle}
        breadcrumb="PPDB"
      />

      {/* Status & Quick CTA Ribbon */}
      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Status Pendaftaran
              </div>
              <div className="mt-1 inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full ${
                    ppdb.is_open ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                />
                <span className="font-display text-lg font-bold text-navy-900">
                  {ppdb.is_open ? 'Pendaftaran Dibuka' : 'Pendaftaran Ditutup'}
                </span>
              </div>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Daya Tampung
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5 font-semibold text-navy-900">
                <Users className="h-4 w-4 text-gold-600" />
                {ppdb.quota}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {ppdb.is_open && ppdb.registration_url && (
              <a
                href={ppdb.registration_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gold-400 px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-gold-300"
              >
                Daftar Online Sekarang
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {ppdb.brochure_url && (
              <a
                href={ppdb.brochure_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-navy-50 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-navy-100"
              >
                <Download className="h-4 w-4" />
                Unduh Brosur
              </a>
            )}
            {ppdb.whatsapp_number && (
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Panitia WA
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Jalur Pendaftaran */}
      {ppdb.paths && ppdb.paths.length > 0 && (
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Pilihan Seleksi
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Jalur Pendaftaran PPDB
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {ppdb.paths.map((path, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-ivory p-7 shadow-card transition hover:border-gold-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-800 text-gold-300">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-800">
                      {path.quota}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy-900">{path.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{path.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Timeline & Requirements Split */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Timeline */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-600">
                <CalendarClock className="h-4 w-4" />
                Alur & Jadwal
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                Tahapan Pelaksanaan PPDB
              </h2>

              <div className="mt-8 space-y-5">
                {(ppdb.timelines || []).map((t, idx) => (
                  <div
                    key={idx}
                    className="relative flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-800 font-display text-sm font-bold text-gold-300">
                      {idx + 1}
                    </div>
                    <div>
                      <span className="inline-block rounded-md bg-gold-50 px-2.5 py-0.5 text-xs font-bold text-gold-700">
                        {t.date_range}
                      </span>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-navy-900">
                        {t.step}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">{t.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-navy-900 p-8 text-white shadow-soft">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-300">
                  Dokumen & Ketentuan
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  Persyaratan Pendaftaran
                </h2>
                <ul className="mt-6 space-y-4">
                  {(ppdb.requirements || []).map((req, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-navy-100">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      {ppdb.faqs && ppdb.faqs.length > 0 && (
        <section className="py-16 md:py-20 bg-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Pertanyaan Umum
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-navy-900">
                FAQ Seputar PPDB
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {ppdb.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-gold-600 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 bg-ivory/60 px-6 py-4 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
