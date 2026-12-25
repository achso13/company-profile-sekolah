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
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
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
  Drawer,
  Dropdown,
  Form,
  Grid,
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
const { useBreakpoint } = Grid;

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isDesktop = !!screens.lg;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdForm] = Form.useForm();

  const isSuperAdmin = user?.role === 'super_admin';

  const menuItems: MenuProps['items'] = useMemo(() => {
    const showGroupLabels = !isDesktop || !collapsed;
    const items: MenuProps['items'] = [
      { key: '/admin', icon: <DashboardOutlined />, label: 'Dashboard' },
      {
        type: 'group',
        label: showGroupLabels ? 'Konten & Publikasi' : '',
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
          label: showGroupLabels ? 'Profil & Akademik' : '',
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
          label: showGroupLabels ? 'Sistem & Interaksi' : '',
          children: [
            { key: '/admin/messages', icon: <MailOutlined />, label: 'Kotak Masuk Pesan' },
            { key: '/admin/settings', icon: <SettingOutlined />, label: 'Pengaturan Sekolah' },
            { key: '/admin/users', icon: <TeamOutlined />, label: 'Pengguna CMS' },
          ],
        }
      );
    }

    return items;
  }, [isSuperAdmin, collapsed, isDesktop]);

  const selectedKey = useMemo(() => {
    const path = location.pathname;
    if (path === '/admin' || path === '/admin/') return '/admin';
    return path;
  }, [location.pathname]);

  const handleNavigate = (key: string) => {
    navigate(key);
    setMobileDrawerOpen(false);
  };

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

  const brandBlock = (isCollapsed: boolean) => (
    <div className="flex h-16 items-center gap-2.5 border-b border-white/15 px-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-400 font-display text-base font-bold text-navy-950">
        {(settings.short_name || 'S').charAt(0).toUpperCase()}
      </div>
      {!isCollapsed && (
        <div className="min-w-0">
          <div className="truncate font-display text-sm font-bold text-white">
            {settings.short_name || 'CMS Sekolah'}
          </div>
          <div className="text-[11px] font-medium text-gold-300">Admin Panel CMS</div>
        </div>
      )}
    </div>
  );

  return (
    <Layout className="min-h-screen">
      {/* Skip link for keyboard navigation inside CMS */}
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Langsung ke konten CMS
      </a>

      {/* Desktop Sidebar */}
      {isDesktop && (
        <Sider
          collapsible
          trigger={null}
          collapsed={collapsed}
          width={256}
          style={{ background: '#0A1C34' }}
        >
          {brandBlock(collapsed)}
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={({ key }) => handleNavigate(key)}
            style={{ background: '#0A1C34', borderInlineEnd: 0, paddingBottom: 24, paddingTop: 8 }}
          />
        </Sider>
      )}

      {/* Mobile / Tablet Navigation Drawer (Escape closable, full touch targets) */}
      <Drawer
        placement="left"
        open={!isDesktop && mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        width={272}
        closable
        title={null}
        styles={{
          header: { background: '#0A1C34', borderBottom: '1px solid rgba(255,255,255,0.12)', display: 'none' },
          body: { background: '#0A1C34', padding: 0 },
        }}
      >
        {brandBlock(false)}
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => handleNavigate(key)}
          style={{ background: '#0A1C34', borderInlineEnd: 0, paddingBottom: 24, paddingTop: 8 }}
        />
      </Drawer>

      <Layout>
        <Header
          style={{
            background: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            paddingInline: isDesktop ? 24 : 16,
            height: 64,
            lineHeight: 'normal',
          }}
          className="flex items-center justify-between gap-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            {isDesktop ? (
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                aria-label={collapsed ? 'Buka sidebar navigasi' : 'Perkecil sidebar navigasi'}
                aria-expanded={!collapsed}
                onClick={() => setCollapsed((c) => !c)}
                style={{ minWidth: 40, minHeight: 40 }}
              />
            ) : (
              <Button
                icon={<MenuOutlined />}
                aria-label="Buka menu CMS"
                aria-expanded={mobileDrawerOpen}
                onClick={() => setMobileDrawerOpen(true)}
                style={{ minHeight: 44, fontWeight: 600 }}
              >
                Menu
              </Button>
            )}

            <Typography.Text strong className="hidden truncate font-display text-navy-900 sm:inline">
              {settings.school_name}
            </Typography.Text>
            <Tag color={isSuperAdmin ? 'gold' : 'blue'} style={{ marginInlineEnd: 0 }}>
              {isSuperAdmin ? 'Super Admin' : 'Editor / Humas'}
            </Tag>
          </div>

          <Space size="small">
            <Link to="/" target="_blank" rel="noreferrer">
              <Button icon={<GlobalOutlined />} style={{ minHeight: 38 }}>
                <span className="hidden sm:inline">Lihat Website</span>
              </Button>
            </Link>
            <Dropdown menu={{ items: userMenu }} placement="bottomRight" trigger={['click']}>
              <Button
                type="text"
                aria-label={`Menu akun ${user?.name || 'pengguna'}`}
                style={{ minHeight: 42, paddingInline: 8 }}
              >
                <Space size="small">
                  <Avatar style={{ backgroundColor: '#0F294A' }} size="small" icon={<UserOutlined />} />
                  <span className="hidden text-sm font-semibold text-slate-800 md:inline">
                    {user?.name}
                  </span>
                </Space>
              </Button>
            </Dropdown>
          </Space>
        </Header>

        <Content id="admin-main-content" className="bg-slate-50 p-4 sm:p-6">
          <Outlet />
        </Content>
      </Layout>

      <Modal
        title="Ganti Password Akun"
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
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item
            name="new_password"
            label="Password Baru"
            rules={[
              { required: true, message: 'Masukkan password baru' },
              { min: 6, message: 'Minimal 6 karakter' },
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};
