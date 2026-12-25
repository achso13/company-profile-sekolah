import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Alert, Button, Form, Input, Typography } from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  LockOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

const CMS_MODULES_SUMMARY = [
  'Publikasi berita sekolah, pengumuman resmi, dan agenda kegiatan',
  'Pengelolaan bagan struktur organisasi, direktori guru, dan galeri kampus',
  'Pembaruan jadwal PPDB, fasilitas akademik, serta kotak masuk pesan pengunjung',
];

export const AdminLoginPage: React.FC = () => {
  const { user, login } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form] = Form.useForm();

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    setError('');
    try {
      await login(values.email, values.password);
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal masuk. Periksa kembali email dan password Anda, lalu pastikan koneksi server aktif.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-12">
      {/* Left Institutional Panel (Modern Academic Navy + Gold architectural rules) */}
      <aside className="flex flex-col justify-between border-b-2 border-gold-400 bg-navy-950 px-6 py-8 text-white sm:px-10 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:px-12 lg:py-12">
        <div>
          <Link
            to="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-navy-200 transition hover:text-gold-300"
          >
            <ArrowLeftOutlined aria-hidden="true" />
            <span>Kembali ke Website Publik</span>
          </Link>

          <div className="mt-8 flex items-center gap-3.5 lg:mt-14">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.school_name}
                width={48}
                height={48}
                className="h-12 w-12 rounded-lg bg-white p-1 object-contain"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gold-400/50 bg-navy-900 font-display text-xl font-bold text-gold-300">
                {(settings.short_name || 'S').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="font-display text-xl font-bold text-white">
                {settings.school_name}
              </div>
              <div className="text-xs font-medium text-gold-300">
                {settings.accreditation || 'Portal Administrasi Sekolah'}
              </div>
            </div>
          </div>

          <div className="mt-8 hidden lg:block">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-gold-300">
              <span className="h-px w-8 bg-gold-400" aria-hidden="true" />
              <span>Sistem Pengelolaan Konten</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold leading-snug text-white">
              Kendali Terpadu untuk Portal Resmi Sekolah
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-navy-200">
              Masuk menggunakan akun Super Admin atau Editor Humas untuk memperbarui konten publik secara langsung dan terverifikasi.
            </p>

            <ul className="mt-8 space-y-3.5 border-t border-white/15 pt-7 text-sm text-navy-100">
              {CMS_MODULES_SUMMARY.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircleOutlined
                    className="mt-1 shrink-0 text-gold-300"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 hidden border-t border-white/15 pt-5 text-xs text-navy-200 lg:flex lg:items-center lg:justify-between">
          <span className="inline-flex items-center gap-1.5">
            <SafetyCertificateOutlined className="text-gold-300" aria-hidden="true" />
            Akses terenkripsi JWT & RBAC
          </span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </aside>

      {/* Right Authentication Canvas */}
      <main className="flex items-center justify-center bg-ivory/60 px-5 py-10 sm:px-8 lg:col-span-7 lg:px-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-9">
          <div className="mb-7">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700">
              Autentikasi Pengelola
            </div>
            <Typography.Title
              level={2}
              style={{
                marginTop: 6,
                marginBottom: 6,
                color: '#0F294A',
                fontFamily: '"Montserrat", "Plus Jakarta Sans", system-ui, sans-serif',
              }}
            >
              Masuk ke Portal CMS
            </Typography.Title>
            <p className="text-sm text-slate-600">
              Masukkan email dan password akun CMS yang terdaftar di {settings.school_name}.
            </p>
          </div>

          {error && (
            <Alert
              type="error"
              message="Autentikasi Gagal"
              description={error}
              showIcon
              className="mb-5"
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            size="large"
            requiredMark="optional"
          >
            <Form.Item
              name="email"
              label={<span className="font-semibold text-navy-900">Email Akun CMS</span>}
              rules={[
                { required: true, message: 'Email wajib diisi' },
                { type: 'email', message: 'Gunakan format email yang valid' },
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-slate-500" aria-hidden="true" />}
                placeholder="nama@sekolah.sch.id"
                autoComplete="email"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span className="font-semibold text-navy-900">Password</span>}
              rules={[{ required: true, message: 'Password wajib diisi' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-500" aria-hidden="true" />}
                placeholder="Masukkan password Anda"
                autoComplete="current-password"
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{ height: 46, fontWeight: 700, marginTop: 8 }}
            >
              Masuk ke Dashboard CMS
            </Button>
          </Form>

          {/* Compact Demo Credential Box */}
          <div className="mt-7 rounded-xl border border-slate-200 bg-ivory p-4">
            <div className="text-xs font-bold uppercase tracking-[0.1em] text-navy-900">
              Akses Cepat Akun Demo
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Untuk pengujian lokal atau pratinjau, pilih salah satu peran di bawah ini:
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Button
                size="middle"
                onClick={() =>
                  form.setFieldsValue({
                    email: 'admin@smanusantara.sch.id',
                    password: 'admin123',
                  })
                }
                style={{ minHeight: 40, fontWeight: 600 }}
              >
                Isi Super Admin
              </Button>
              <Button
                size="middle"
                onClick={() =>
                  form.setFieldsValue({
                    email: 'editor@smanusantara.sch.id',
                    password: 'editor123',
                  })
                }
                style={{ minHeight: 40, fontWeight: 600 }}
              >
                Isi Editor / Humas
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
