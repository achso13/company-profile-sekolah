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
import type { HeroSlider } from '../../types';

export const SlidersManagerPage: React.FC = () => {
  const [items, setItems] = useState<HeroSlider[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HeroSlider | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<HeroSlider[]>('/admin/sliders');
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
    form.setFieldsValue({ is_active: true, sort_order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (record: HeroSlider) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/sliders/${editing.id}`, values);
        message.success('Slider diperbarui');
      } else {
        await api.post('/admin/sliders', values);
        message.success('Slider ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error('Gagal menyimpan slider');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/sliders/${id}`);
    message.success('Slider dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Hero Slider Beranda</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Slide
        </Button>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        scroll={{ x: 750 }}
        columns={[
          { title: 'Urutan', dataIndex: 'sort_order', width: 80 },
          {
            title: 'Banner',
            dataIndex: 'image_url',
            width: 110,
            render: (url: string) => <Image src={url} width={92} height={54} className="rounded object-cover" />,
          },
          {
            title: 'Judul & Subjudul',
            render: (_, r) => (
              <div>
                {r.badge && <Tag color="gold">{r.badge}</Tag>}
                <div className="font-semibold text-navy-900 mt-1">{r.title}</div>
                <div className="text-xs text-slate-500 line-clamp-1">{r.subtitle}</div>
              </div>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'is_active',
            width: 100,
            render: (active: boolean) => <Tag color={active ? 'green' : 'default'}>{active ? 'Aktif' : 'Nonaktif'}</Tag>,
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit slide ${r.title}`} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus slide ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus slide ${r.title}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Hero Slider' : 'Tambah Hero Slider'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={680}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="badge" label="Label Badge Atas (Opsional)">
            <Input placeholder="Contoh: Akreditasi A • Sekolah Penggerak" />
          </Form.Item>
          <Form.Item name="title" label="Judul Utama Slide" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="subtitle" label="Subjudul / Deskripsi">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="image_url" label="Gambar Background Slide" rules={[{ required: true }]}>
            <ImageUploadInput folder="sliders" />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="cta_label" label="Teks Tombol Utama">
              <Input placeholder="Info PPDB 2026/2027" />
            </Form.Item>
            <Form.Item name="cta_link" label="Link Tombol Utama">
              <Input placeholder="/ppdb" />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="secondary_cta_label" label="Teks Tombol Kedua (Opsional)">
              <Input placeholder="Profil Sekolah" />
            </Form.Item>
            <Form.Item name="secondary_cta_link" label="Link Tombol Kedua">
              <Input placeholder="/tentang" />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="sort_order" label="Urutan">
              <InputNumber className="w-full" />
            </Form.Item>
            <Form.Item name="is_active" label="Aktif Ditampilkan" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};
