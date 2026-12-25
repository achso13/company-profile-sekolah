import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Drawer,
  Form,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import api from '../../services/api';
import type { ContactMessage } from '../../types';
import { formatDateID } from '../../utils/format';

export const MessagesManagerPage: React.FC = () => {
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [active, setActive] = useState<ContactMessage | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<ContactMessage[]>('/admin/messages');
      setItems(data || []);
    } catch {
      setError('Gagal memuat kotak masuk pesan. Coba muat ulang.');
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
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [items, search, statusFilter]);

  const openDetail = async (record: ContactMessage) => {
    setActive(record);
    form.setFieldsValue({
      status: record.status === 'unread' ? 'read' : record.status,
      admin_note: record.admin_note,
    });
    if (record.status === 'unread') {
      await api.put(`/admin/messages/${record.id}`, {
        status: 'read',
        admin_note: record.admin_note,
      });
      fetchData();
    }
  };

  const handleUpdate = async (values: { status: string; admin_note: string }) => {
    if (!active) return;
    setSaving(true);
    try {
      await api.put(`/admin/messages/${active.id}`, values);
      message.success('Status pesan diperbarui');
      setActive(null);
      fetchData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/messages/${id}`);
    message.success('Pesan dihapus');
    fetchData();
  };

  return (
    <Card
      title={
        <Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>
          Kotak Masuk Pesan Pengunjung
        </Typography.Title>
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

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          allowClear
          prefix={<SearchOutlined className="text-slate-500" />}
          placeholder="Cari nama pengirim, email, atau subjek..."
          aria-label="Cari pesan masuk"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-sm"
        />
        <Select
          aria-label="Filter status pesan"
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ minWidth: 180 }}
          options={[
            { value: 'all', label: `Semua Pesan (${items.length})` },
            { value: 'unread', label: 'Belum Dibaca' },
            { value: 'read', label: 'Sudah Dibaca' },
            { value: 'replied', label: 'Sudah Dibalas' },
          ]}
        />
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={filteredItems}
        scroll={{ x: 750 }}
        locale={{
          emptyText: search || statusFilter !== 'all'
            ? 'Tidak ada pesan yang sesuai dengan filter.'
            : 'Belum ada pesan masuk dari pengunjung website.',
        }}
        columns={[
          {
            title: 'Pengirim',
            render: (_, r) => (
              <div>
                <div className="font-semibold text-navy-900">{r.name}</div>
                <div className="text-xs text-slate-600">{r.email}</div>
              </div>
            ),
          },
          {
            title: 'Subjek & Pesan',
            render: (_, r) => (
              <div>
                <div className="font-medium text-navy-900">{r.subject}</div>
                <div className="text-xs text-slate-600 line-clamp-1">{r.message}</div>
              </div>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            width: 120,
            render: (s: string) => (
              <Tag color={s === 'unread' ? 'gold' : s === 'replied' ? 'green' : 'blue'}>
                {s === 'unread' ? 'Belum Dibaca' : s === 'replied' ? 'Dibalas' : 'Dibaca'}
              </Tag>
            ),
          },
          {
            title: 'Tanggal',
            dataIndex: 'created_at',
            width: 150,
            render: (v: string) => formatDateID(v, 'DD MMM YYYY HH:mm'),
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Tooltip title="Baca detail pesan">
                  <Button
                    size="small"
                    icon={<EyeOutlined />}
                    aria-label={`Baca pesan dari ${r.name}`}
                    onClick={() => openDetail(r)}
                  />
                </Tooltip>
                <Popconfirm title="Hapus pesan ini?" onConfirm={() => handleDelete(r.id)}>
                  <Tooltip title="Hapus pesan">
                    <Button
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      aria-label={`Hapus pesan dari ${r.name}`}
                    />
                  </Tooltip>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Drawer
        title="Detail Pesan Masuk"
        open={!!active}
        onClose={() => setActive(null)}
        width={560}
      >
        {active && (
          <div className="space-y-6">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Nama">{active.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{active.email}</Descriptions.Item>
              <Descriptions.Item label="Telepon/WA">{active.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="Subjek">{active.subject}</Descriptions.Item>
              <Descriptions.Item label="Waktu Kirim">
                {formatDateID(active.created_at, 'DD MMMM YYYY HH:mm')}
              </Descriptions.Item>
            </Descriptions>

            <div>
              <Typography.Text strong>Isi Pesan:</Typography.Text>
              <div className="mt-2 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                {active.message}
              </div>
            </div>

            <Form form={form} layout="vertical" onFinish={handleUpdate}>
              <Form.Item name="status" label="Status Tindak Lanjut">
                <Select
                  options={[
                    { value: 'unread', label: 'Belum Dibaca' },
                    { value: 'read', label: 'Sudah Dibaca' },
                    { value: 'replied', label: 'Sudah Dibalas' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="admin_note" label="Catatan Internal Admin">
                <Input.TextArea rows={3} placeholder="Misal: Sudah dihubungi via WA oleh Humas" />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={saving}>
                Simpan Status & Catatan
              </Button>
            </Form>
          </div>
        )}
      </Drawer>
    </Card>
  );
};
