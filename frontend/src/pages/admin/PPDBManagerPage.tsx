import React, { useEffect, useState } from 'react';
import { Button, Card, Divider, Form, Input, Space, Spin, Switch, Typography, message } from 'antd';
import { MinusCircleOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { ImageUploadInput } from '../../components/admin/ImageUploadInput';
import type { PPDBInfo } from '../../types';

export const PPDBManagerPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    api
      .get<PPDBInfo>('/admin/ppdb')
      .then((res) => form.setFieldsValue(res.data))
      .finally(() => setLoading(false));
  }, [form]);

  const handleSave = async (values: PPDBInfo) => {
    setSaving(true);
    try {
      await api.put('/admin/ppdb', values);
      message.success('Pengaturan PPDB berhasil disimpan');
    } catch {
      message.error('Gagal menyimpan pengaturan PPDB');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Pengaturan Informasi PPDB</Typography.Title>}
      extra={
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={() => form.submit()}>
          Simpan Perubahan
        </Button>
      }
    >
      <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={handleSave}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Form.Item name="academic_year" label="Tahun Ajaran" rules={[{ required: true }]}>
            <Input placeholder="2026/2027" />
          </Form.Item>
          <Form.Item name="quota" label="Daya Tampung / Kuota">
            <Input placeholder="360 Siswa (10 Rombel)" />
          </Form.Item>
          <Form.Item name="is_open" label="Status Pendaftaran Dibuka" valuePropName="checked">
            <Switch checkedChildren="DIBUKA" unCheckedChildren="DITUTUP" />
          </Form.Item>
        </div>

        <Form.Item name="hero_title" label="Judul Banner PPDB">
          <Input />
        </Form.Item>
        <Form.Item name="hero_subtitle" label="Subjudul Banner PPDB">
          <Input.TextArea rows={2} />
        </Form.Item>

        <div className="grid gap-4 sm:grid-cols-2">
          <Form.Item name="registration_url" label="Link Formulir Pendaftaran Eksternal">
            <Input placeholder="https://forms.gle/..." />
          </Form.Item>
          <Form.Item name="whatsapp_number" label="Nomor WhatsApp Panitia PPDB (format 628xxx)">
            <Input placeholder="6281234567890" />
          </Form.Item>
        </div>

        <Form.Item name="brochure_url" label="File Brosur PPDB (PDF / Gambar)">
          <ImageUploadInput folder="ppdb" accept="image/*,.pdf" />
        </Form.Item>

        <Divider orientation="left">Jalur Pendaftaran</Divider>
        <Form.List name="paths">
          {(fields, { add, remove }) => (
            <div className="space-y-3">
              {fields.map(({ key, name, ...rest }) => (
                <Card size="small" key={key} className="bg-slate-50">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Form.Item {...rest} name={[name, 'name']} label="Nama Jalur" rules={[{ required: true }]}>
                      <Input placeholder="Jalur Prestasi" />
                    </Form.Item>
                    <Form.Item {...rest} name={[name, 'quota']} label="Kuota">
                      <Input placeholder="30% Kuota" />
                    </Form.Item>
                    <div className="flex items-end pb-6">
                      <Button danger icon={<MinusCircleOutlined />} onClick={() => remove(name)}>
                        Hapus Jalur
                      </Button>
                    </div>
                  </div>
                  <Form.Item {...rest} name={[name, 'description']} label="Keterangan" className="mb-0">
                    <Input.TextArea rows={2} />
                  </Form.Item>
                </Card>
              ))}
              <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                Tambah Jalur Pendaftaran
              </Button>
            </div>
          )}
        </Form.List>

        <Divider orientation="left">Timeline / Jadwal Pelaksanaan</Divider>
        <Form.List name="timelines">
          {(fields, { add, remove }) => (
            <div className="space-y-3">
              {fields.map(({ key, name, ...rest }) => (
                <Card size="small" key={key} className="bg-slate-50">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Form.Item {...rest} name={[name, 'step']} label="Tahap" rules={[{ required: true }]}>
                      <Input placeholder="1. Pendaftaran Online" />
                    </Form.Item>
                    <Form.Item {...rest} name={[name, 'date_range']} label="Rentang Tanggal">
                      <Input placeholder="1 Mei – 10 Juni 2026" />
                    </Form.Item>
                    <div className="flex items-end pb-6">
                      <Button danger icon={<MinusCircleOutlined />} onClick={() => remove(name)}>
                        Hapus Tahap
                      </Button>
                    </div>
                  </div>
                  <Form.Item {...rest} name={[name, 'description']} label="Deskripsi" className="mb-0">
                    <Input />
                  </Form.Item>
                </Card>
              ))}
              <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                Tambah Tahapan Jadwal
              </Button>
            </div>
          )}
        </Form.List>

        <Divider orientation="left">Persyaratan Pendaftaran</Divider>
        <Form.List name="requirements">
          {(fields, { add, remove }) => (
            <div className="space-y-2">
              {fields.map(({ key, name, ...rest }) => (
                <div key={key} className="flex items-start gap-2">
                  <Form.Item {...rest} name={name} className="mb-2 flex-1">
                    <Input placeholder="Tuliskan satu poin persyaratan..." />
                  </Form.Item>
                  <Button
                    danger
                    aria-label="Hapus persyaratan"
                    icon={<MinusCircleOutlined />}
                    onClick={() => remove(name)}
                  />
                </div>
              ))}
              <Button type="dashed" onClick={() => add('')} icon={<PlusOutlined />}>
                Tambah Persyaratan
              </Button>
            </div>
          )}
        </Form.List>

        <Divider orientation="left">FAQ PPDB</Divider>
        <Form.List name="faqs">
          {(fields, { add, remove }) => (
            <div className="space-y-3">
              {fields.map(({ key, name, ...rest }) => (
                <Card size="small" key={key} className="bg-slate-50">
                  <Form.Item {...rest} name={[name, 'question']} label="Pertanyaan" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item {...rest} name={[name, 'answer']} label="Jawaban" rules={[{ required: true }]}>
                    <Input.TextArea rows={2} />
                  </Form.Item>
                  <Button danger size="small" icon={<MinusCircleOutlined />} onClick={() => remove(name)}>
                    Hapus FAQ
                  </Button>
                </Card>
              ))}
              <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                Tambah FAQ
              </Button>
            </div>
          )}
        </Form.List>
      </Form>
      </Spin>
    </Card>
  );
};
