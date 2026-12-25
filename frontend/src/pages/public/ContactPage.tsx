import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/public/PageHeader';
import { RecaptchaBox } from '../../components/public/RecaptchaBox';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsappURL } from '../../utils/format';

interface ContactPageProps {
  recaptchaSiteKey?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '',
}) => {
  const { settings } = useSettings();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [recaptchaResetSignal, setRecaptchaResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const recaptchaEnabled = recaptchaSiteKey.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (recaptchaEnabled && !recaptchaToken) {
      setErrorMsg('Mohon selesaikan verifikasi Google reCAPTCHA terlebih dahulu sebelum mengirim pesan.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = recaptchaEnabled
        ? { ...form, recaptcha_token: recaptchaToken }
        : form;
      const { data } = await api.post<{ message: string }>('/public/contact', payload);
      setSuccessMsg(data.message || 'Pesan Anda berhasil dikirim!');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      if (recaptchaEnabled) {
        setRecaptchaToken('');
        setRecaptchaResetSignal((n) => n + 1);
      }
    } catch (err: unknown) {
      const apiErr = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setErrorMsg(apiErr || 'Gagal mengirim pesan. Pastikan semua kolom diisi dengan benar.');
      if (recaptchaEnabled) {
        setRecaptchaToken('');
        setRecaptchaResetSignal((n) => n + 1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Hubungi Kami"
        title="Kontak & Lokasi Sekolah"
        subtitle="Tim Humas dan Tata Usaha siap melayani pertanyaan orang tua, calon peserta didik, alumni, maupun mitra kerjasama."
        breadcrumb="Kontak"
      />

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Contact Info Cards */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl bg-navy-900 p-8 text-white shadow-soft">
                <h2 className="font-display text-2xl font-bold text-white">Informasi Kontak</h2>
                <p className="mt-2 text-sm text-navy-200">
                  Silakan hubungi kami melalui kanal resmi berikut atau kunjungi langsung kampus sekolah.
                </p>

                <div className="mt-7 space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-gold-300">Alamat Kampus</div>
                      <div className="mt-0.5 text-navy-100 leading-relaxed">{settings.address}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-gold-300">Telepon</div>
                      <div className="mt-0.5 text-navy-100">{settings.phone}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-gold-300">Email Resmi</div>
                      <div className="mt-0.5 text-navy-100">{settings.email}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-gold-300">Jam Layanan</div>
                      <div className="mt-0.5 text-navy-100">{settings.operational_hours}</div>
                    </div>
                  </div>
                </div>

                {settings.whatsapp && (
                  <a
                    href={buildWhatsappURL(
                      settings.whatsapp,
                      `Halo ${settings.school_name}, saya ingin bertanya...`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-8 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat Langsung via WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
                  Formulir Pesan
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                  Kirim Pesan ke Sekolah
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Pesan Anda akan langsung masuk ke Kotak Masuk tim admin & humas sekolah.
                </p>

                {successMsg && (
                  <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-900">
                        Nama Lengkap *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Nama Anda"
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 transition focus:border-navy-700"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-900">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="nama@email.com"
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 transition focus:border-navy-700"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-900">
                        No. WhatsApp / Telepon
                      </label>
                      <input
                        id="contact-phone"
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="08xxxxxxxxxx"
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 transition focus:border-navy-700"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-900">
                        Subjek Pesan *
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Misal: Informasi PPDB / Kerjasama"
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 transition focus:border-navy-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-900">
                      Isi Pesan *
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tuliskan pertanyaan atau pesan Anda secara lengkap..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900 transition focus:border-navy-700"
                    />
                  </div>

                  {recaptchaEnabled && (
                    <div>
                      <RecaptchaBox
                        siteKey={recaptchaSiteKey}
                        onChange={(token) => {
                          setRecaptchaToken(token);
                          if (token && errorMsg.includes('reCAPTCHA')) {
                            setErrorMsg('');
                          }
                        }}
                        resetSignal={recaptchaResetSignal}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-navy-900 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Mengirim Pesan...' : 'Kirim Pesan'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Google Maps Embed */}
          {settings.maps_embed_url && (
            <div className="mt-14 overflow-hidden rounded-2xl border border-slate-200 shadow-card">
              <iframe
                title="Peta Lokasi Sekolah"
                src={settings.maps_embed_url}
                className="h-[400px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
