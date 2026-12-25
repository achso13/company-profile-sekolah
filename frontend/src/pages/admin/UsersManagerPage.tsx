import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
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
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types';
import { formatDateID } from '../../utils/format';

export const UsersManagerPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [items, setItems] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<User[]>('/admin/users');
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
    form.setFieldsValue({ role: 'editor', is_active: true });
    setModalOpen(true);
  };

  const openEdit = (record: User) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name,
      email: record.email,
      role: record.role,
      is_active: record.is_active,
      password: '',
    });
    setModalOpen(true);
  };

  const handleSave = async (values: Record<string, unknown>) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/users/${editing.id}`, values);
        message.success('Pengguna diperbarui');
      } else {
        await api.post('/admin/users', values);
        message.success('Pengguna baru ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal menyimpan pengguna';
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/admin/users/${id}`);
      message.success('Pengguna dihapus');
      fetchData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal menghapus pengguna';
      message.error(msg);
    }
  };

  return (
    <Card
      title={<Typography.Title level={4} style={{ margin: 0, fontFamily: '"Montserrat", sans-serif' }}>Manajemen Pengguna CMS</Typography.Title>}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Tambah Akun CMS
        </Button>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        scroll={{ x: 700 }}
        columns={[
          {
            title: 'Nama',
            dataIndex: 'name',
            render: (name: string, r) => (
              <div>
                <span className="font-semibold text-navy-900">{name}</span>
                {r.id === currentUser?.id && <Tag className="ml-2">Anda</Tag>}
              </div>
            ),
          },
          { title: 'Email', dataIndex: 'email' },
          {
            title: 'Role',
            dataIndex: 'role',
            render: (role: string) => (
              <Tag color={role === 'super_admin' ? 'gold' : 'blue'}>
                {role === 'super_admin' ? 'Super Admin' : 'Editor / Humas'}
              </Tag>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'is_active',
            render: (a: boolean) => <Tag color={a ? 'green' : 'red'}>{a ? 'Aktif' : 'Nonaktif'}</Tag>,
          },
          {
            title: 'Dibuat',
            dataIndex: 'created_at',
            render: (v: string) => formatDateID(v),
          },
          {
            title: 'Aksi',
            width: 110,
            render: (_, r) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} aria-label={`Edit akun ${r.name}`} onClick={() => openEdit(r)} />
                {r.id !== currentUser?.id && (
                  <Popconfirm title="Hapus akun pengguna ini?" onConfirm={() => handleDelete(r.id)}>
                    <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Hapus akun ${r.name}`} />
                  </Popconfirm>
                )}
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Pengguna CMS' : 'Tambah Pengguna CMS'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Nama Lengkap" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true }, { type: 'email', message: 'Email tidak valid' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label={editing ? 'Password Baru (kosongkan jika tidak ingin mengganti)' : 'Password'}
            rules={editing ? [{ min: 6, message: 'Minimal 6 karakter' }] : [{ required: true }, { min: 6 }]}
          >
            <Input.Password />
          </Form.Item>
          <div className="grid gap-4 sm:grid-cols-2">
            <Form.Item name="role" label="Hak Akses (Role)" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'super_admin', label: 'Super Admin (Akses Penuh)' },
                  { value: 'editor', label: 'Editor / Humas (Konten)' },
                ]}
              />
            </Form.Item>
            <Form.Item name="is_active" label="Status Akun Aktif" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  );
};
