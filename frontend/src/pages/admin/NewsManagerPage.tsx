import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Drawer,
  Form,
  Image,
  Input,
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
import { RichTextEditor } from '../../components/admin/RichTextEditor';
import type { NewsPost } from '../../types';
import { formatDateID } from '../../utils/format';

const NEWS_CATEGORIES = ['Berita Sekolah', 'Prestasi', 'Akademik', 'PPDB', 'Kegiatan', 'Fasilitas', 'Opini'];

export const NewsManagerPage: React.FC = () => {
  const [items, setItems] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<NewsPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<NewsPost[]>('/admin/news');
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
      category: 'Berita Sekolah',
      status: 'draft',
      is_featured: false,
      tags: [],
      content: '',
    });
    setDrawerOpen(true);
  };

  const openEdit = (record: NewsPost) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      tags: record.tags || [],
    });
    setDrawerOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/news/${editing.id}`, values);
        message.success('Berita berhasil diperbarui');
      } else {
        await api.post('/admin/news', values);
        message.success('Berita berhasil ditambahkan');
      }
      setDrawerOpen(false);
      fetchData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal menyimpan berita';
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/news/${id}`);
    message.success('Berita dihapus');
    fetchData();
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0 }}>Kelola Berita Sekolah</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tulis Berita Baru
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
            title: 'Cover',
            dataIndex: 'cover_url',
            width: 84,
            render: (url: string) =>
              url ? (
                <Image src={url} width={64} height={44} className="rounded object-cover" />
              ) : (
                <span className="text-xs text-slate-400">-</span>
              ),
          },
          {
            title: 'Judul & Kategori',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.title}</div>
                <Space size={6} className="mt-1">
                  <Tag color="blue">{r.category}</Tag>
                  {r.is_featured && <Tag color="gold">Unggulan</Tag>}
                  <span className="text-xs text-slate-400">/{r.slug}</span>
                </Space>
              </div>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            width: 110,
            render: (status: string) => (
              <Tag color={status === 'published' ? 'green' : 'default'}>
                {status === 'published' ? 'Published' : 'Draft'}
              </Tag>
            ),
          },
          {
            title: 'Tanggal & Views',
            width: 160,
            render: (_, r) => (
              <div className="text-xs text-slate-500">
                <div>{formatDateID(r.published_at || r.created_at)}</div>
                <div>{r.views} kali dibaca</div>
              </div>
            ),
          },
          {
            title: 'Aksi',
            width: 120,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
                <Popconfirm title="Hapus berita ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Drawer
        title={editing ? 'Edit Berita' : 'Tulis Berita Baru'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={820}
        destroyOnClose
        extra={
          <Space>
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              Simpan Berita
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item
            name="title"
            label="Judul Berita"
            rules={[{ required: true, message: 'Judul berita wajib diisi' }]}
          >
            <Input placeholder="Contoh: Siswa SMA Nusantara Raih Medali Emas OSN" />
          </Form.Item>

          <div className="grid gap-4 sm:grid-cols-3">
            <Form.Item name="category" label="Kategori" rules={[{ required: true }]}>
              <Select options={NEWS_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            </Form.Item>
            <Form.Item name="status" label="Status Publikasi" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'draft', label: 'Draft (Belum Tayang)' },
                  { value: 'published', label: 'Published (Tayang)' },
                ]}
              />
            </Form.Item>
            <Form.Item name="is_featured" label="Berita Utama (Featured)" valuePropName="checked">
              <Switch checkedChildren="Ya" unCheckedChildren="Tidak" />
            </Form.Item>
          </div>

          <Form.Item
            name="slug"
            label="Slug URL (Opsional — otomatis dibuat dari judul jika dikosongkan)"
          >
            <Input placeholder="judul-berita-otomatis" />
          </Form.Item>

          <Form.Item name="cover_url" label="Gambar Cover">
            <ImageUploadInput folder="news" />
          </Form.Item>

          <Form.Item name="excerpt" label="Ringkasan Singkat (Excerpt)">
            <Input.TextArea rows={2} placeholder="Ringkasan singkat yang tampil di kartu berita..." />
          </Form.Item>

          <Form.Item
            name="content"
            label="Isi Berita (Rich Text)"
            rules={[{ required: true, message: 'Isi berita wajib diisi' }]}
          >
            <RichTextEditor />
          </Form.Item>

          <Form.Item name="tags" label="Tag / Kata Kunci">
            <Select mode="tags" placeholder="Ketik tag lalu tekan Enter (misal: OSN, Prestasi)" />
          </Form.Item>
        </Form>
      </Drawer>
    </Card>
  );
};
