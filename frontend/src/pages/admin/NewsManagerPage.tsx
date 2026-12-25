import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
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
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import api from '../../services/api';
import { ImageUploadInput } from '../../components/admin/ImageUploadInput';
import { RichTextEditor } from '../../components/admin/RichTextEditor';
import type { NewsPost } from '../../types';
import { formatDateID } from '../../utils/format';

const NEWS_CATEGORIES = ['Berita Sekolah', 'Prestasi', 'Akademik', 'PPDB', 'Kegiatan', 'Fasilitas', 'Opini'];

export const NewsManagerPage: React.FC = () => {
  const [items, setItems] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<NewsPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<NewsPost[]>('/admin/news');
      setItems(data || []);
    } catch {
      setError('Gagal memuat daftar berita. Periksa koneksi server lalu coba muat ulang.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [items, search, statusFilter]);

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
      title={
        <Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>
          Kelola Berita Sekolah
        </Typography.Title>
      }
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ minHeight: 40 }}>
          Tulis Berita Baru
        </Button>
      }
    >
      {error && (
        <Alert
          type="error"
          showIcon
          message={error}
          className="mb-4"
          action={
            <Button size="small" icon={<ReloadOutlined />} onClick={fetchData}>
              Muat Ulang
            </Button>
          }
        />
      )}

      {/* Working Search & Status Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          allowClear
          prefix={<SearchOutlined className="text-slate-500" />}
          placeholder="Cari judul, kategori, atau slug berita..."
          aria-label="Cari berita"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-sm"
        />
        <Select
          aria-label="Filter status publikasi"
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ minWidth: 180 }}
          options={[
            { value: 'all', label: `Semua Status (${items.length})` },
            { value: 'published', label: 'Published (Tayang)' },
            { value: 'draft', label: 'Draft' },
          ]}
        />
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={filteredItems}
        scroll={{ x: 760 }}
        locale={{
          emptyText: search || statusFilter !== 'all'
            ? 'Tidak ada berita yang cocok dengan filter pencarian.'
            : 'Belum ada berita. Klik "Tulis Berita Baru" untuk mulai menerbitkan.',
        }}
        columns={[
          {
            title: 'Cover',
            dataIndex: 'cover_url',
            width: 84,
            render: (url: string) =>
              url ? (
                <Image src={url} width={64} height={44} className="rounded object-cover" />
              ) : (
                <span className="text-xs text-slate-600">-</span>
              ),
          },
          {
            title: 'Judul & Kategori',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.title}</div>
                <Space size={6} wrap className="mt-1">
                  <Tag color="blue">{r.category}</Tag>
                  {r.is_featured && <Tag color="gold">Unggulan</Tag>}
                  <span className="text-xs text-slate-600">/{r.slug}</span>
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
              <div className="text-xs text-slate-600">
                <div>{formatDateID(r.published_at || r.created_at)}</div>
                <div>{r.views} kali dibaca</div>
              </div>
            ),
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Tooltip title="Edit berita">
                  <Button
                    size="small"
                    icon={<EditOutlined />}
                    aria-label={`Edit berita ${r.title}`}
                    onClick={() => openEdit(r)}
                  />
                </Tooltip>
                <Popconfirm title="Hapus berita ini?" onConfirm={() => handleDelete(r.id)}>
                  <Tooltip title="Hapus berita">
                    <Button
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      aria-label={`Hapus berita ${r.title}`}
                    />
                  </Tooltip>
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
        destroyOnHidden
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
            label="Slug URL (Opsional, otomatis dibuat dari judul jika dikosongkan)"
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
