import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import idID from 'antd/locale/id_ID';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminLoginPage } from './AdminLoginPage';
import { DashboardPage } from './DashboardPage';
import { NewsManagerPage } from './NewsManagerPage';
import { AnnouncementsManagerPage } from './AnnouncementsManagerPage';
import { AchievementsManagerPage } from './AchievementsManagerPage';
import { GalleryManagerPage } from './GalleryManagerPage';
import { SlidersManagerPage } from './SlidersManagerPage';
import { OrgMembersManagerPage } from './OrgMembersManagerPage';
import { ExtracurricularsManagerPage } from './ExtracurricularsManagerPage';
import { FacilitiesManagerPage } from './FacilitiesManagerPage';
import { PPDBManagerPage } from './PPDBManagerPage';
import { SettingsManagerPage } from './SettingsManagerPage';
import { MessagesManagerPage } from './MessagesManagerPage';
import { UsersManagerPage } from './UsersManagerPage';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
        <Spin size="large" />
        <span className="text-sm font-medium text-slate-600">Memuat sesi CMS...</span>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

const RequireSuperAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (user?.role !== 'super_admin') {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
};

const AdminRoutes: React.FC = () => {
  return (
    <ConfigProvider
      locale={idID}
      theme={{
        token: {
          colorPrimary: '#0F294A',
          colorLink: '#1D447B',
          borderRadius: 8,
          fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
        },
        components: {
          Menu: {
            darkItemBg: '#0A1C34',
            darkItemColor: '#D5E2F1',
            darkItemHoverColor: '#FFFFFF',
            darkItemHoverBg: 'rgba(255,255,255,0.10)',
            darkItemSelectedBg: '#DF9F37',
            darkItemSelectedColor: '#0A1C34',
            darkGroupTitleColor: '#E9B963',
          },
        },
      }}
    >
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="news" element={<NewsManagerPage />} />
          <Route path="announcements" element={<AnnouncementsManagerPage />} />
          <Route path="achievements" element={<AchievementsManagerPage />} />
          <Route path="gallery" element={<GalleryManagerPage />} />

          {/* Super Admin Only Routes */}
          <Route
            path="sliders"
            element={
              <RequireSuperAdmin>
                <SlidersManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="org-members"
            element={
              <RequireSuperAdmin>
                <OrgMembersManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="extracurriculars"
            element={
              <RequireSuperAdmin>
                <ExtracurricularsManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="facilities"
            element={
              <RequireSuperAdmin>
                <FacilitiesManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="ppdb"
            element={
              <RequireSuperAdmin>
                <PPDBManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="messages"
            element={
              <RequireSuperAdmin>
                <MessagesManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="settings"
            element={
              <RequireSuperAdmin>
                <SettingsManagerPage />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="users"
            element={
              <RequireSuperAdmin>
                <UsersManagerPage />
              </RequireSuperAdmin>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </ConfigProvider>
  );
};

export default AdminRoutes;
