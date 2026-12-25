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
import type { Facility } from '../../types';

export const FacilitiesManagerPage: React.FC = () => {
  const [items, setItems] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Facility | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Facility[]>('/admin/facilities');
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
      type: 'fasilitas',
      is_active: true,
      sort_order: items.length + 1,
      highlights: [],
    });
    setModalOpen(true);
  };

  const openEdit = (record: Facility) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      highlights: record.highlights || [],
    });
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/facilities/${editing.id}`, values);
        message.success('Data diperbarui');
      } else {
        await api.post('/admin/facilities', values);
        message.success('Data ditambahkan');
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
    await api.delete(`/admin/facilities/${id}`);
    message.success('Data dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Fasilitas & Program Akademik</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Fasilitas / Program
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
            title: 'Nama & Ringkasan',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.name}</div>
                <div className="text-xs text-slate-500 line-clamp-1">{r.summary}</div>
              </div>
            ),
          },
          {
            title: 'Tipe',
            dataIndex: 'type',
            width: 150,
            render: (t: string) => (
              <Tag color={t === 'program_akademik' ? 'gold' : 'blue'}>
                {t === 'program_akademik' ? 'Program Akademik' : 'Fasilitas Kampus'}
              </Tag>
            ),
          },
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
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit ${r.name}`} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus item ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus ${r.name}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Fasilitas / Program' : 'Tambah Fasilitas / Program'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={680}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="name" label="Nama Fasilitas / Program" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="type" label="Jenis" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'program_akademik', label: 'Program Akademik' },
                  { value: 'fasilitas', label: 'Fasilitas Kampus' },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item name="summary" label="Ringkasan Singkat" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="description" label="Deskripsi Lengkap">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="highlights" label="Poin Keunggulan (ketik lalu tekan Enter)">
            <Select mode="tags" placeholder="Misal: Kapasitas 36 siswa, Wi-Fi Fiber" />
          </Form.Item>
          <Form.Item name="image_url" label="Foto">
            <ImageUploadInput folder="facilities" />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="sort_order" label="Urutan">
              <InputNumber className="w-full" />
            </Form.Item>
            <Form.Item name="is_active" label="Aktif" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};
