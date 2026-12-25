import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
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
import type { Announcement } from '../../types';
import { formatDateID } from '../../utils/format';

export const AnnouncementsManagerPage: React.FC = () => {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Announcement[]>('/admin/announcements');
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
    form.setFieldsValue({ type: 'pengumuman', status: 'published', is_pinned: false });
    setModalOpen(true);
  };

  const openEdit = (record: Announcement) => {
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
        await api.put(`/admin/announcements/${editing.id}`, payload);
        message.success('Pengumuman/Agenda diperbarui');
      } else {
        await api.post('/admin/announcements', payload);
        message.success('Pengumuman/Agenda ditambahkan');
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
    await api.delete(`/admin/announcements/${id}`);
    message.success('Data dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Pengumuman & Agenda Sekolah</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Pengumuman / Agenda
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
            title: 'Judul',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.title}</div>
                <Space size={6} className="mt-1">
                  <Tag color={r.type === 'agenda' ? 'blue' : 'gold'}>{r.type.toUpperCase()}</Tag>
                  {r.is_pinned && <Tag color="red">Disematkan</Tag>}
                </Space>
              </div>
            ),
          },
          {
            title: 'Tanggal Kegiatan',
            dataIndex: 'event_date',
            width: 150,
            render: (v: string) => formatDateID(v),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            width: 110,
            render: (s: string) => (
              <Tag color={s === 'published' ? 'green' : 'default'}>{s}</Tag>
            ),
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit ${r.title}`} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus item ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus ${r.title}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Pengumuman / Agenda' : 'Tambah Pengumuman / Agenda'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={680}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="title" label="Judul" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-3">
            <Form.Item name="type" label="Tipe" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'pengumuman', label: 'Pengumuman' },
                  { value: 'agenda', label: 'Agenda' },
                ]}
              />
            </Form.Item>
            <Form.Item name="status" label="Status" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'published', label: 'Published' },
                  { value: 'draft', label: 'Draft' },
                ]}
              />
            </Form.Item>
            <Form.Item name="is_pinned" label="Sematkan (Penting)" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="event_date" label="Tanggal Acara / Efektif">
              <DatePicker className="w-full" format="DD/MM/YYYY" />
            </Form.Item>
            <Form.Item name="location" label="Lokasi (Opsional)">
              <Input placeholder="Contoh: Auditorium Utama" />
            </Form.Item>
          </div>
          <Form.Item name="summary" label="Ringkasan Singkat">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="content" label="Isi Lengkap">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="attachment_url" label="Lampiran Dokumen (PDF / Gambar, Opsional)">
            <ImageUploadInput folder="announcements" accept="image/*,.pdf" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
