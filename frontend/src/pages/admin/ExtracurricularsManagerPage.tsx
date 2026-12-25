import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { ImageUploadInput } from '../../components/admin/ImageUploadInput';
import type { Extracurricular } from '../../types';

const EKSKUL_CATS = ['Sains & Teknologi', 'Akademik & Bahasa', 'Kepemimpinan', 'Olahraga', 'Seni & Budaya', 'Keagamaan'];

export const ExtracurricularsManagerPage: React.FC = () => {
  const [items, setItems] = useState<Extracurricular[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Extracurricular | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Extracurricular[]>('/admin/extracurriculars');
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ category: 'Sains & Teknologi', is_active: true, sort_order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (record: Extracurricular) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/extracurriculars/${editing.id}`, values);
        message.success('Ekstrakurikuler diperbarui');
      } else {
        await api.post('/admin/extracurriculars', values);
        message.success('Ekstrakurikuler ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error('Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/extracurriculars/${id}`);
    message.success('Data dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Ekstrakurikuler Sekolah</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Ekstrakurikuler
        </Button>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        scroll={{ x: 800 }}
        columns={[
          {
            title: 'Foto',
            dataIndex: 'image_url',
            width: 84,
            render: (url: string) =>
              url ? <Image src={url} width={60} height={42} className="rounded object-cover" /> : '-',
          },
          {
            title: 'Nama Ekskul',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.name}</div>
                <div className="text-xs text-slate-500">Pembina: {r.coach_name}</div>
              </div>
            ),
          },
          { title: 'Kategori', dataIndex: 'category', render: (c: string) => <Tag color="blue">{c}</Tag> },
          { title: 'Jadwal', dataIndex: 'schedule' },
          {
            title: 'Status',
            dataIndex: 'is_active',
            width: 90,
            render: (a: boolean) => <Tag color={a ? 'green' : 'default'}>{a ? 'Aktif' : 'Nonaktif'}</Tag>,
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit ekstrakurikuler ${r.name}`} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus ekstrakurikuler ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus ekstrakurikuler ${r.name}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={650}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Nama Ekstrakurikuler" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="category" label="Kategori" rules={[{ required: true }]}>
              <Select options={EKSKUL_CATS.map((c) => ({ value: c, label: c }))} />
            </Form.Item>
            <Form.Item name="coach_name" label="Guru Pembina / Pelatih">
              <Input />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="schedule" label="Jadwal Latihan">
              <Input placeholder="Contoh: Rabu & Jumat, 15.30 WIB" />
            </Form.Item>
            <Form.Item name="location" label="Lokasi Latihan">
              <Input placeholder="Contoh: Lab Komputer / GOR" />
            </Form.Item>
          </div>
          <Form.Item name="image_url" label="Foto Kegiatan">
            <ImageUploadInput folder="extracurriculars" />
          </Form.Item>
          <Form.Item name="description" label="Deskripsi">
            <Input.TextArea rows={3} />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="sort_order" label="Urutan">
              <InputNumber className="w-full" />
            </Form.Item>
            <Form.Item name="is_active" label="Status Aktif" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};
