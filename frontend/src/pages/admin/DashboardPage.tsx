import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Card, Col, List, Row, Space, Statistic, Tag, Typography } from 'antd';
import {
  ApartmentOutlined,
  CalendarOutlined,
  CloudServerOutlined,
  FileTextOutlined,
  MailOutlined,
  PictureOutlined,
  PlusOutlined,
  ReloadOutlined,
  SolutionOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { DashboardPayload } from '../../types';
import { formatDateID } from '../../utils/format';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get<DashboardPayload>('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setError('Gagal memuat ringkasan dashboard dari server.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = data?.stats;
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <div className="space-y-6">
      {/* Action-oriented Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography.Title
            level={3}
            style={{
              margin: 0,
              color: '#0F294A',
              fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
            }}
          >
            Selamat Datang, {user?.name}
          </Typography.Title>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span>Pantau publikasi terbaru, pesan pengunjung, dan kelengkapan data sekolah.</span>
            {data && (
              <Tag icon={<CloudServerOutlined />} color={data.storage_mode === 'supabase' ? 'green' : 'gold'}>
                Media: {data.storage_mode === 'supabase' ? 'Supabase Storage' : 'Lokal (Dev)'}
              </Tag>
            )}
          </div>
        </div>

        <Space wrap>
          <Link to="/admin/news">
            <Button type="primary" icon={<PlusOutlined />} style={{ minHeight: 40, fontWeight: 600 }}>
              Kelola Berita
            </Button>
          </Link>
          {isSuperAdmin && (
            <Link to="/admin/ppdb">
              <Button icon={<SolutionOutlined />} style={{ minHeight: 40 }}>
                Pengaturan PPDB
              </Button>
            </Link>
          )}
        </Space>
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message="Gagal memuat data dashboard"
          description={error}
          action={
            <Button size="small" icon={<ReloadOutlined />} onClick={loadDashboard}>
              Muat Ulang
            </Button>
          }
        />
      )}

      {/* Priority Attention Banner for Unread Visitor Messages */}
      {isSuperAdmin && (stats?.unread_messages || 0) > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<MailOutlined />}
          message={`Ada ${stats?.unread_messages} pesan pengunjung yang belum dibaca`}
          description="Tinjau pesan dari halaman Kontak agar pertanyaan calon siswa dan orang tua segera ditindaklanjuti."
          action={
            <Link to="/admin/messages">
              <Button type="primary" size="small">
                Buka Kotak Masuk
              </Button>
            </Link>
          }
        />
      )}

      {/* Compact Content Inventory Summary */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Total Berita"
              value={stats?.news_total || 0}
              prefix={<FileTextOutlined />}
              suffix={<span className="text-xs text-slate-600">({stats?.news_published || 0} tayang)</span>}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Pengumuman" value={stats?.announcements || 0} prefix={<CalendarOutlined />} />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Prestasi" value={stats?.achievements || 0} prefix={<TrophyOutlined />} />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Foto Galeri" value={stats?.gallery || 0} prefix={<PictureOutlined />} />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Guru & Staf" value={stats?.org_members || 0} prefix={<ApartmentOutlined />} />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Pesan Baru"
              value={stats?.unread_messages || 0}
              prefix={<MailOutlined />}
              valueStyle={{ color: (stats?.unread_messages || 0) > 0 ? '#825014' : '#0F294A' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title="Berita Terbaru"
            extra={<Link to="/admin/news">Kelola Semua</Link>}
            loading={loading}
          >
            <List
              dataSource={data?.recent_news || []}
              locale={{
                emptyText: (
                  <div className="py-6 text-slate-600">
                    Belum ada berita yang ditulis.{' '}
                    <Link to="/admin/news" className="font-semibold text-navy-800 underline">
                      Tulis berita pertama
                    </Link>
                  </div>
                ),
              }}
              renderItem={(item) => (
                <List.Item
                  extra={
                    <Tag color={item.status === 'published' ? 'green' : 'default'}>
                      {item.status === 'published' ? 'Published' : 'Draft'}
                    </Tag>
                  }
                >
                  <List.Item.Meta
                    title={<span className="font-semibold text-navy-900">{item.title}</span>}
                    description={
                      <Space size="small" wrap className="text-xs text-slate-600">
                        <span>{item.category}</span>
                        <span>·</span>
                        <span>{formatDateID(item.published_at || item.created_at)}</span>
                        <span>·</span>
                        <span>{item.views} views</span>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title="Kotak Masuk Terbaru"
            extra={isSuperAdmin ? <Link to="/admin/messages">Buka Inbox</Link> : null}
            loading={loading}
          >
            <List
              dataSource={data?.recent_messages || []}
              locale={{
                emptyText: (
                  <div className="py-6 text-slate-600">
                    Belum ada pesan masuk dari halaman Kontak.
                  </div>
                ),
              }}
              renderItem={(msg) => (
                <List.Item
                  extra={
                    <Tag
                      color={
                        msg.status === 'unread' ? 'gold' : msg.status === 'replied' ? 'green' : 'blue'
                      }
                    >
                      {msg.status === 'unread'
                        ? 'Belum Dibaca'
                        : msg.status === 'replied'
                          ? 'Dibalas'
                          : 'Dibaca'}
                    </Tag>
                  }
                >
                  <List.Item.Meta
                    title={<span className="font-semibold text-navy-900">{msg.subject}</span>}
                    description={`${msg.name} (${msg.email}) · ${formatDateID(msg.created_at)}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
