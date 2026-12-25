import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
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
import dayjs from 'dayjs';
import api from '../../services/api';
import { ImageUploadInput } from '../../components/admin/ImageUploadInput';
import type { GalleryItem } from '../../types';
import { formatDateID } from '../../utils/format';

const GALLERY_CATS = ['Kegiatan Sekolah', 'Akademik', 'Fasilitas', 'Ekstrakurikuler', 'Olahraga', 'Seni & Budaya'];

export const GalleryManagerPage: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<GalleryItem[]>('/admin/gallery');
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
    form.setFieldsValue({ category: 'Kegiatan Sekolah', sort_order: 0, is_featured: false });
    setModalOpen(true);
  };

  const openEdit = (record: GalleryItem) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      event_date: record.event_date ? dayjs(record.event_date) : null,
    });
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        event_date: values.event_date ? (values.event_date as dayjs.Dayjs).toISOString() : null,
      };
      if (editing) {
        await api.put(`/admin/gallery/${editing.id}`, payload);
        message.success('Foto galeri diperbarui');
      } else {
        await api.post('/admin/gallery', payload);
        message.success('Foto ditambahkan ke galeri');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error('Gagal menyimpan galeri');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/gallery/${id}`);
    message.success('Foto dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Galeri Kegiatan Sekolah</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Foto Galeri
        </Button>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        scroll={{ x: 750 }}
        columns={[
          {
            title: 'Foto',
            dataIndex: 'image_url',
            width: 90,
            render: (url: string) => <Image src={url} width={72} height={50} className="rounded object-cover" />,
          },
          {
            title: 'Judul & Deskripsi',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.title}</div>
                <div className="text-xs text-slate-500">{r.description}</div>
              </div>
            ),
          },
          {
            title: 'Kategori',
            dataIndex: 'category',
            render: (c: string) => <Tag color="blue">{c}</Tag>,
          },
          {
            title: 'Tanggal',
            dataIndex: 'event_date',
            width: 140,
            render: (v: string) => formatDateID(v),
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit foto ${r.title}`} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus foto ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus foto ${r.title}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={620}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="title" label="Judul Foto" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="category" label="Kategori" rules={[{ required: true }]}>
              <Select options={GALLERY_CATS.map((c) => ({ value: c, label: c }))} />
            </Form.Item>
            <Form.Item name="event_date" label="Tanggal Kegiatan">
              <DatePicker className="w-full" format="DD/MM/YYYY" />
            </Form.Item>
          </div>
          <Form.Item name="image_url" label="Foto" rules={[{ required: true, message: 'Foto wajib diisi' }]}>
            <ImageUploadInput folder="gallery" />
          </Form.Item>
          <Form.Item name="description" label="Keterangan">
            <Input.TextArea rows={2} />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="sort_order" label="Urutan Tampil">
              <InputNumber className="w-full" />
            </Form.Item>
            <Form.Item name="is_featured" label="Tampil di Beranda" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};
