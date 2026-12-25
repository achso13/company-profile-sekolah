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
import type { Achievement } from '../../types';

const CATEGORIES = ['Akademik', 'Sains & Teknologi', 'Olahraga', 'Seni & Budaya', 'Keagamaan'];
const LEVELS = ['Kabupaten/Kota', 'Provinsi', 'Nasional', 'Internasional'];

export const AchievementsManagerPage: React.FC = () => {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Achievement[]>('/admin/achievements');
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
    form.setFieldsValue({
      category: 'Akademik',
      level: 'Nasional',
      year: new Date().getFullYear(),
      is_featured: false,
    });
    setModalOpen(true);
  };

  const openEdit = (record: Achievement) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/achievements/${editing.id}`, values);
        message.success('Data prestasi diperbarui');
      } else {
        await api.post('/admin/achievements', values);
        message.success('Data prestasi ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error('Gagal menyimpan prestasi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/achievements/${id}`);
    message.success('Prestasi dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Prestasi Siswa & Sekolah</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Prestasi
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
            width: 80,
            render: (url: string) =>
              url ? <Image src={url} width={56} height={42} className="rounded object-cover" /> : '-',
          },
          {
            title: 'Kejuaraan & Siswa',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.title}</div>
                <div className="text-xs text-slate-500">{r.student_name}</div>
              </div>
            ),
          },
          {
            title: 'Peringkat / Tingkat',
            render: (_, r) => (
              <Space wrap>
                <Tag color="gold">{r.rank}</Tag>
                <Tag color="blue">{r.level}</Tag>
                <Tag>{r.year}</Tag>
              </Space>
            ),
          },
          {
            title: 'Kategori',
            dataIndex: 'category',
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit prestasi ${r.title}`} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus prestasi ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus prestasi ${r.title}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Prestasi' : 'Tambah Prestasi Baru'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={650}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="title" label="Nama Lomba / Kejuaraan" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="student_name" label="Nama Siswa / Tim Pemenang" rules={[{ required: true }]}>
            <Input placeholder="Contoh: Farhan Ramadhan (XI MIPA 1)" />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="category" label="Kategori" rules={[{ required: true }]}>
              <Select options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
            </Form.Item>
            <Form.Item name="level" label="Tingkat" rules={[{ required: true }]}>
              <Select options={LEVELS.map((l) => ({ value: l, label: l }))} />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Form.Item name="rank" label="Peringkat / Penghargaan" rules={[{ required: true }]}>
              <Input placeholder="Contoh: Medali Emas / Juara 1" />
            </Form.Item>
            <Form.Item name="year" label="Tahun" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={2000} max={2100} />
            </Form.Item>
            <Form.Item name="is_featured" label="Tampil di Beranda" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
          <Form.Item name="image_url" label="Foto Dokumentasi">
            <ImageUploadInput folder="achievements" />
          </Form.Item>
          <Form.Item name="description" label="Deskripsi Singkat">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
