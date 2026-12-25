import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Card,
  Form,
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
import { DeleteOutlined, EditOutlined, PlusOutlined, UserOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { ImageUploadInput } from '../../components/admin/ImageUploadInput';
import type { OrgMember } from '../../types';

const DIVISIONS = [
  'Pimpinan',
  'Guru MIPA',
  'Guru IPS',
  'Guru Bahasa & Seni',
  'Guru Agama & PPKn',
  'Bimbingan Konseling',
  'Tata Usaha & IT',
];

export const OrgMembersManagerPage: React.FC = () => {
  const [items, setItems] = useState<OrgMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<OrgMember | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<OrgMember[]>('/admin/org-members');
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
      division: 'Guru MIPA',
      is_leadership: false,
      is_active: true,
      sort_order: items.length + 1,
      parent_id: null,
    });
    setModalOpen(true);
  };

  const openEdit = (record: OrgMember) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        parent_id: values.parent_id ? Number(values.parent_id) : null,
      };
      if (editing) {
        await api.put(`/admin/org-members/${editing.id}`, payload);
        message.success('Data anggota diperbarui');
      } else {
        await api.post('/admin/org-members', payload);
        message.success('Anggota struktur ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal menyimpan data';
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/admin/org-members/${id}`);
    message.success('Anggota dihapus');
    fetchData();
  };

  const memberMap = new Map(items.map((m) => [m.id, m]));

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Struktur Organisasi & Guru/Staf</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Anggota
        </Button>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        scroll={{ x: 850 }}
        columns={[
          {
            title: 'Nama & Jabatan',
            render: (_, r) => (
              <Space>
                <Avatar src={r.photo_url || undefined} icon={<UserOutlined />} size={42} />
                <div>
                  <div className="font-semibold text-navy-900">{r.name}</div>
                  <div className="text-xs text-slate-500">{r.position}</div>
                </div>
              </Space>
            ),
          },
          {
            title: 'Divisi',
            dataIndex: 'division',
            render: (d: string) => <Tag color="blue">{d}</Tag>,
          },
          {
            title: 'Posisi Bagan',
            render: (_, r) => (
              <div>
                <Tag color={r.is_leadership ? 'gold' : 'default'}>
                  {r.is_leadership ? 'Tampil di Bagan Pimpinan' : 'Direktori Guru/Staf'}
                </Tag>
                {r.parent_id && memberMap.get(r.parent_id) && (
                  <div className="mt-1 text-xs text-slate-500">
                    Atasan: {memberMap.get(r.parent_id)?.name}
                  </div>
                )}
              </div>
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
                <Popconfirm title="Hapus data ini?" onConfirm={() => handleDelete(r.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus ${r.name}`} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Anggota Struktur' : 'Tambah Anggota Struktur / Guru'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={680}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="name" label="Nama Lengkap & Gelar" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="position" label="Jabatan" rules={[{ required: true }]}>
              <Input placeholder="Contoh: Wakasek Bidang Kurikulum" />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="division" label="Divisi / Kelompok" rules={[{ required: true }]}>
              <Select options={DIVISIONS.map((d) => ({ value: d, label: d }))} />
            </Form.Item>
            <Form.Item name="nip" label="NIP / NUPTK (Opsional)">
              <Input />
            </Form.Item>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item
              name="is_leadership"
              label="Tampilkan di Bagan Hierarki Pimpinan"
              valuePropName="checked"
            >
              <Switch checkedChildren="Ya (Bagan)" unCheckedChildren="Direktori Saja" />
            </Form.Item>
            <Form.Item name="parent_id" label="Atasan Langsung (Untuk Garis Bagan)">
              <Select
                allowClear
                placeholder="Kosongkan jika Pimpinan Tertinggi"
                options={items
                  .filter((m) => m.is_leadership && m.id !== editing?.id)
                  .map((m) => ({ value: m.id, label: `${m.position} (${m.name})` }))}
              />
            </Form.Item>
          </div>
          <Form.Item name="photo_url" label="Foto Profil">
            <ImageUploadInput folder="org" />
          </Form.Item>
          <Form.Item name="bio" label="Biografi Singkat">
            <Input.TextArea rows={2} />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="sort_order" label="Urutan Tampil">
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
