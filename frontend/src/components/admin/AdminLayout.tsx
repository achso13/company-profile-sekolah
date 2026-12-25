import React, { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ApartmentOutlined,
  AppstoreOutlined,
  BankOutlined,
  CalendarOutlined,
  DashboardOutlined,
  FileTextOutlined,
  GlobalOutlined,
  KeyOutlined,
  LogoutOutlined,
  MailOutlined,
  PictureOutlined,
  SettingOutlined,
  SolutionOutlined,
  TeamOutlined,
  TrophyOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Button,
  Dropdown,
  Form,
  Input,
  Layout,
  Menu,
  Modal,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import type { MenuProps } from 'antd';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import api from '../../services/api';

const { Header, Sider, Content } = Layout;

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdForm] = Form.useForm();

  const isSuperAdmin = user?.role === 'super_admin';

  const menuItems: MenuProps['items'] = useMemo(() => {
    const items: MenuProps['items'] = [
      { key: '/admin', icon: <DashboardOutlined />, label: 'Dashboard' },
      {
        type: 'group',
        label: collapsed ? '' : 'Konten & Publikasi',
        children: [
          { key: '/admin/news', icon: <FileTextOutlined />, label: 'Berita Sekolah' },
          { key: '/admin/announcements', icon: <CalendarOutlined />, label: 'Pengumuman & Agenda' },
          { key: '/admin/achievements', icon: <TrophyOutlined />, label: 'Prestasi Siswa' },
          { key: '/admin/gallery', icon: <PictureOutlined />, label: 'Galeri Kegiatan' },
        ],
      },
    ];

    if (isSuperAdmin) {
      items.push(
        {
          type: 'group',
          label: collapsed ? '' : 'Profil & Akademik',
          children: [
            { key: '/admin/sliders', icon: <VideoCameraOutlined />, label: 'Hero Slider' },
            { key: '/admin/org-members', icon: <ApartmentOutlined />, label: 'Struktur Organisasi' },
            { key: '/admin/facilities', icon: <BankOutlined />, label: 'Fasilitas & Akademik' },
            { key: '/admin/extracurriculars', icon: <AppstoreOutlined />, label: 'Ekstrakurikuler' },
            { key: '/admin/ppdb', icon: <SolutionOutlined />, label: 'Pengaturan PPDB' },
          ],
        },
        {
          type: 'group',
          label: collapsed ? '' : 'Sistem & Interaksi',
          children: [
            { key: '/admin/messages', icon: <MailOutlined />, label: 'Kotak Masuk Pesan' },
            { key: '/admin/settings', icon: <SettingOutlined />, label: 'Pengaturan Sekolah' },
            { key: '/admin/users', icon: <TeamOutlined />, label: 'Pengguna CMS' },
          ],
        }
      );
    }

    return items;
  }, [isSuperAdmin, collapsed]);

  const selectedKey = useMemo(() => {
    const path = location.pathname;
    if (path === '/admin' || path === '/admin/') return '/admin';
    return path;
  }, [location.pathname]);

  const handleChangePassword = async (values: { current_password: string; new_password: string }) => {
    setPwdLoading(true);
    try {
      await api.put('/auth/change-password', values);
      message.success('Password berhasil diperbarui');
      setPwdOpen(false);
      pwdForm.resetFields();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal mengganti password';
      message.error(msg);
    } finally {
      setPwdLoading(false);
    }
  };

  const userMenu: MenuProps['items'] = [
    {
      key: 'pwd',
      icon: <KeyOutlined />,
      label: 'Ganti Password',
      onClick: () => setPwdOpen(true),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Keluar',
      danger: true,
      onClick: () => {
        logout();
        navigate('/admin/login');
      },
    },
  ];

  return (
    <Layout className="min-h-screen">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        width={250}
        style={{ background: '#0A1C34' }}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-400 font-serif text-base font-bold text-navy-950">
            S
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-white">
                {settings.short_name || 'CMS Sekolah'}
              </div>
              <div className="text-[11px] text-gold-300">Admin Panel CMS</div>
            </div>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: '#0A1C34', borderInlineEnd: 0, paddingBottom: 24 }}
        />
      </Sider>

      <Layout>
        <Header className="flex items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-3">
            <Typography.Text strong className="text-navy-900 hidden sm:inline">
              {settings.school_name}
            </Typography.Text>
            <Tag color={isSuperAdmin ? 'gold' : 'blue'}>
              {isSuperAdmin ? 'Super Admin' : 'Editor / Humas'}
            </Tag>
          </div>

          <Space size="middle">
            <Link to="/" target="_blank">
              <Button icon={<GlobalOutlined />} size="small">
                Lihat Website
              </Button>
            </Link>
            <Dropdown menu={{ items: userMenu }} placement="bottomRight">
              <Space className="cursor-pointer">
                <Avatar style={{ backgroundColor: '#0F294A' }} icon={<UserOutlined />} />
                <span className="hidden text-sm font-medium text-slate-700 md:inline">
                  {user?.name}
                </span>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content className="bg-slate-50 p-4 sm:p-6">
          <Outlet />
        </Content>
      </Layout>

      <Modal
        title="Ganti Password"
        open={pwdOpen}
        onCancel={() => setPwdOpen(false)}
        onOk={() => pwdForm.submit()}
        confirmLoading={pwdLoading}
        okText="Simpan Password"
        cancelText="Batal"
      >
        <Form form={pwdForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="current_password"
            label="Password Saat Ini"
            rules={[{ required: true, message: 'Masukkan password saat ini' }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="new_password"
            label="Password Baru"
            rules={[
              { required: true, message: 'Masukkan password baru' },
              { min: 6, message: 'Minimal 6 karakter' },
            ]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};
