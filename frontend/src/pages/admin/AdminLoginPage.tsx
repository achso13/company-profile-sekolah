import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Alert, Button, Form, Input, Typography } from 'antd';
import { ArrowLeftOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { RecaptchaNotice } from '../../components/public/RecaptchaNotice';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import {
  acquireRecaptchaBadge,
  executeRecaptchaV3,
  preloadRecaptchaV3,
} from '../../utils/recaptcha';

interface AdminLoginPageProps {
  recaptchaSiteKey?: string;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '',
}) => {
  const { user, login } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form] = Form.useForm();

  const recaptchaEnabled = recaptchaSiteKey.trim().length > 0;

  useEffect(() => {
    if (!recaptchaEnabled || user) return;
    preloadRecaptchaV3(recaptchaSiteKey);
    return acquireRecaptchaBadge();
  }, [recaptchaEnabled, recaptchaSiteKey, user]);

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    setError('');
    try {
      let recaptchaToken = '';
      if (recaptchaEnabled) {
        recaptchaToken = await executeRecaptchaV3(recaptchaSiteKey, 'login');
      }
      await login(values.email, values.password, recaptchaToken || undefined);
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        (err instanceof Error ? err.message : '') ||
        'Gagal masuk. Periksa kembali email dan password Anda, lalu pastikan koneksi server aktif.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-10 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 border-t-4 border-t-navy-900 bg-white p-7 shadow-card sm:p-9">
        {/* Compact Brand Header */}
        <div className="mb-7 flex items-center gap-3.5 border-b border-slate-100 pb-5">
          {settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt={settings.school_name}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-lg object-contain"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 font-display text-lg font-bold text-gold-300">
              {(settings.short_name || 'S').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate font-display text-base font-bold text-navy-900">
              {settings.school_name}
            </div>
            <div className="text-xs font-semibold text-gold-700">Portal CMS Sekolah</div>
          </div>
        </div>

        <div className="mb-6">
          <Typography.Title
            level={2}
            style={{
              marginTop: 0,
              marginBottom: 6,
              color: '#0F294A',
              fontFamily: '"Montserrat", "Plus Jakarta Sans", system-ui, sans-serif',
            }}
          >
            Masuk ke Portal CMS
          </Typography.Title>
          <p className="text-sm text-slate-600">
            Masukkan email dan password akun pengelola untuk mengakses dashboard.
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
          <RecaptchaNotice visible={recaptchaEnabled} />
        </Form>

        {/* Compact Demo Credential Helper */}
        <div className="mt-7 rounded-xl border border-slate-200 bg-ivory p-4">
          <div className="text-xs font-bold uppercase tracking-[0.1em] text-navy-900">
            Akses Cepat Akun Demo
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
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

      <Link
        to="/"
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy-900 transition hover:text-gold-700"
      >
        <ArrowLeftOutlined aria-hidden="true" />
        <span>Kembali ke Website Publik</span>
      </Link>
    </main>
  );
};
