import React, { useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Space, Spin, Tabs, Typography, message } from 'antd';
import { MinusCircleOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { ImageUploadInput } from '../../components/admin/ImageUploadInput';
import { useSettings } from '../../context/SettingsContext';
import type { SchoolSetting } from '../../types';

export const SettingsManagerPage: React.FC = () => {
  const { reloadSettings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    api
      .get<SchoolSetting>('/admin/settings')
      .then((res) => form.setFieldsValue(res.data))
      .finally(() => setLoading(false));
  }, [form]);

  const handleSave = async (values: SchoolSetting) => {
    setSaving(true);
    try {
      await api.put('/admin/settings', values);
      await reloadSettings();
      message.success('Pengaturan sekolah berhasil disimpan!');
    } catch {
      message.error('Gagal menyimpan pengaturan sekolah');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Pengaturan Identitas & Profil Sekolah</Typography.Title>}
      extra={
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={() => form.submit()}>
          Simpan Semua Pengaturan
        </Button>
      }
    >
      <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={handleSave}>
        <Tabs
          items={[
            {
              key: 'identity',
              label: 'Identitas & Statistik',
              children: (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Form.Item name="school_name" label="Nama Lengkap Sekolah" rules={[{ required: true }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="short_name" label="Nama Singkat">
                      <Input />
                    </Form.Item>
                  </div>
                  <Form.Item name="tagline" label="Slogan / Tagline">
                    <Input />
                  </Form.Item>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Form.Item name="accreditation" label="Status Akreditasi">
                      <Input placeholder="Akreditasi A (Unggul)" />
                    </Form.Item>
                    <Form.Item name="founded_year" label="Tahun Berdiri">
                      <InputNumber className="w-full" min={1900} max={2100} />
                    </Form.Item>
                  </div>
                  <Form.Item name="logo_url" label="Logo Sekolah (Opsional)">
                    <ImageUploadInput folder="branding" />
                  </Form.Item>
                  <div className="grid gap-4 sm:grid-cols-4">
                    <Form.Item name="stats_students" label="Jumlah Siswa Aktif">
                      <InputNumber className="w-full" min={0} />
                    </Form.Item>
                    <Form.Item name="stats_teachers" label="Jumlah Guru & Staf">
                      <InputNumber className="w-full" min={0} />
                    </Form.Item>
                    <Form.Item name="stats_alumni" label="Total Alumni">
                      <InputNumber className="w-full" min={0} />
                    </Form.Item>
                    <Form.Item name="stats_achievements" label="Total Prestasi">
                      <InputNumber className="w-full" min={0} />
                    </Form.Item>
                  </div>
                </div>
              ),
            },
            {
              key: 'about',
              label: 'Kepala Sekolah, Sejarah & Visi-Misi',
              children: (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Form.Item name="principal_name" label="Nama Kepala Sekolah">
                      <Input />
                    </Form.Item>
                    <Form.Item name="principal_title" label="Jabatan Kepala Sekolah">
                      <Input />
                    </Form.Item>
                  </div>
                  <Form.Item name="principal_photo_url" label="Foto Kepala Sekolah">
                    <ImageUploadInput folder="branding" />
                  </Form.Item>
                  <Form.Item name="principal_message" label="Sambutan Kepala Sekolah">
                    <Input.TextArea rows={5} />
                  </Form.Item>
                  <Form.Item name="about_history" label="Sejarah Singkat Sekolah">
                    <Input.TextArea rows={4} />
                  </Form.Item>
                  <Form.Item name="vision" label="Visi Sekolah">
                    <Input.TextArea rows={2} />
                  </Form.Item>

                  <Typography.Text strong>Misi Sekolah</Typography.Text>
                  <Form.List name="missions">
                    {(fields, { add, remove }) => (
                      <div className="space-y-2">
                        {fields.map(({ key, name, ...rest }) => (
                          <div key={key} className="flex items-start gap-2">
                            <Form.Item {...rest} name={name} className="mb-1 flex-1">
                              <Input />
                            </Form.Item>
                            <Button
                              danger
                              aria-label="Hapus poin misi"
                              icon={<MinusCircleOutlined />}
                              onClick={() => remove(name)}
                            />
                          </div>
                        ))}
                        <Button type="dashed" onClick={() => add('')} icon={<PlusOutlined />}>
                          Tambah Poin Misi
                        </Button>
                      </div>
                    )}
                  </Form.List>

                  <div className="pt-3">
                    <Typography.Text strong>Nilai-Nilai Inti Sekolah</Typography.Text>
                  </div>
                  <Form.List name="core_values">
                    {(fields, { add, remove }) => (
                      <div className="space-y-2">
                        {fields.map(({ key, name, ...rest }) => (
                          <div key={key} className="flex items-start gap-2">
                            <Form.Item {...rest} name={name} className="mb-1 flex-1">
                              <Input />
                            </Form.Item>
                            <Button
                              danger
                              aria-label="Hapus nilai inti"
                              icon={<MinusCircleOutlined />}
                              onClick={() => remove(name)}
                            />
                          </div>
                        ))}
                        <Button type="dashed" onClick={() => add('')} icon={<PlusOutlined />}>
                          Tambah Nilai Inti
                        </Button>
                      </div>
                    )}
                  </Form.List>
                </div>
              ),
            },
            {
              key: 'contact',
              label: 'Kontak, Maps & Media Sosial',
              children: (
                <div className="space-y-4">
                  <Form.Item name="address" label="Alamat Lengkap">
                    <Input.TextArea rows={2} />
                  </Form.Item>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Form.Item name="phone" label="Telepon">
                      <Input />
                    </Form.Item>
                    <Form.Item name="whatsapp" label="WhatsApp (format 628xxx)">
                      <Input />
                    </Form.Item>
                    <Form.Item name="email" label="Email Resmi">
                      <Input />
                    </Form.Item>
                  </div>
                  <Form.Item name="operational_hours" label="Jam Operasional">
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name="maps_embed_url"
                    label="URL Embed Google Maps (src dari iframe Google Maps)"
                  >
                    <Input.TextArea rows={2} placeholder="https://www.google.com/maps/embed?pb=..." />
                  </Form.Item>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Form.Item name="instagram_url" label="URL Instagram">
                      <Input />
                    </Form.Item>
                    <Form.Item name="youtube_url" label="URL YouTube">
                      <Input />
                    </Form.Item>
                    <Form.Item name="facebook_url" label="URL Facebook">
                      <Input />
                    </Form.Item>
                    <Form.Item name="tiktok_url" label="URL TikTok">
                      <Input />
                    </Form.Item>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Form>
      </Spin>
    </Card>
  );
};
