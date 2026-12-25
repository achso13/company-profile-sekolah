import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Divider, Form, Input, Space, Typography } from 'antd';
import { ArrowLeftOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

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
        'Gagal masuk. Periksa email, password, dan pastikan server backend aktif.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-4">
      <Card className="w-full max-w-md rounded-2xl shadow-2xl border-0">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 font-serif text-xl font-bold text-gold-300">
            S
          </div>
          <Typography.Title level={3} style={{ marginBottom: 4, color: '#0F294A' }}>
            Portal CMS Sekolah
          </Typography.Title>
          <Typography.Text type="secondary">{settings.school_name}</Typography.Text>
        </div>

        {error && <Alert type="error" message={error} showIcon className="mb-4" />}

        <Form form={form} layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="email"
            label="Email Akun CMS"
            rules={[
              { required: true, message: 'Email wajib diisi' },
              { type: 'email', message: 'Format email tidak valid' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="admin@smanusantara.sch.id" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Password wajib diisi' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Masukkan password" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block loading={loading}>
            Masuk ke Dashboard CMS
          </Button>
        </Form>

        <Divider plain>
          <span className="text-xs text-slate-400">Akun Demo Default</span>
        </Divider>

        <Space direction="vertical" className="w-full" size="small">
          <Button
            size="small"
            block
            onClick={() =>
              form.setFieldsValue({ email: 'admin@smanusantara.sch.id', password: 'admin123' })
            }
          >
            Isi Super Admin (admin@smanusantara.sch.id)
          </Button>
          <Button
            size="small"
            block
            onClick={() =>
              form.setFieldsValue({ email: 'editor@smanusantara.sch.id', password: 'editor123' })
            }
          >
            Isi Editor/Humas (editor@smanusantara.sch.id)
          </Button>
        </Space>

        <div className="mt-5 text-center">
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-navy-700 hover:underline">
            <ArrowLeftOutlined /> Kembali ke Website Publik
          </Link>
        </div>
      </Card>
    </div>
  );
};
