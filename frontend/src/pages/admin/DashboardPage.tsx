import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Col, List, Row, Space, Statistic, Tag, Typography } from 'antd';
import {
  ApartmentOutlined,
  CalendarOutlined,
  CloudServerOutlined,
  FileTextOutlined,
  MailOutlined,
  PictureOutlined,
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

  useEffect(() => {
    api
      .get<DashboardPayload>('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Typography.Title level={3} style={{ margin: 0, color: '#0F294A' }}>
            Selamat Datang, {user?.name}
          </Typography.Title>
          <Typography.Text type="secondary">
            Ringkasan konten dan aktivitas portal company profile sekolah.
          </Typography.Text>
        </div>
        {data && (
          <Tag icon={<CloudServerOutlined />} color={data.storage_mode === 'supabase' ? 'green' : 'gold'}>
            Media Storage: {data.storage_mode === 'supabase' ? 'Supabase Storage' : 'Local Dev Fallback'}
          </Tag>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Total Berita"
              value={stats?.news_total || 0}
              prefix={<FileTextOutlined />}
              suffix={<span className="text-xs text-slate-400">({stats?.news_published || 0} tayang)</span>}
            />
          </Card>
        </Col>
        <Col xs={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Pengumuman" value={stats?.announcements || 0} prefix={<CalendarOutlined />} />
          </Card>
        </Col>
        <Col xs={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Prestasi" value={stats?.achievements || 0} prefix={<TrophyOutlined />} />
          </Card>
        </Col>
        <Col xs={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Foto Galeri" value={stats?.gallery || 0} prefix={<PictureOutlined />} />
          </Card>
        </Col>
        <Col xs={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic title="Guru & Staf" value={stats?.org_members || 0} prefix={<ApartmentOutlined />} />
          </Card>
        </Col>
        <Col xs={12} md={8} lg={4}>
          <Card loading={loading}>
            <Statistic
              title="Pesan Baru"
              value={stats?.unread_messages || 0}
              prefix={<MailOutlined />}
              valueStyle={{ color: (stats?.unread_messages || 0) > 0 ? '#C88622' : undefined }}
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
              renderItem={(item) => (
                <List.Item
                  extra={
                    <Tag color={item.status === 'published' ? 'green' : 'default'}>
                      {item.status === 'published' ? 'Published' : 'Draft'}
                    </Tag>
                  }
                >
                  <List.Item.Meta
                    title={item.title}
                    description={
                      <Space size="small" className="text-xs">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{formatDateID(item.published_at || item.created_at)}</span>
                        <span>•</span>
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
            extra={user?.role === 'super_admin' ? <Link to="/admin/messages">Buka Inbox</Link> : null}
            loading={loading}
          >
            <List
              dataSource={data?.recent_messages || []}
              renderItem={(msg) => (
                <List.Item
                  extra={
                    <Tag
                      color={
                        msg.status === 'unread' ? 'gold' : msg.status === 'replied' ? 'green' : 'blue'
                      }
                    >
                      {msg.status}
                    </Tag>
                  }
                >
                  <List.Item.Meta
                    title={msg.subject}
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
