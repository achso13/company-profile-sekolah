export interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'editor';
  is_active: boolean;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface SchoolSetting {
  id: number;
  school_name: string;
  short_name: string;
  tagline: string;
  logo_url: string;
  accreditation: string;
  founded_year: number;
  principal_name: string;
  principal_title: string;
  principal_photo_url: string;
  principal_message: string;
  about_history: string;
  vision: string;
  missions: string[];
  core_values: string[];
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  operational_hours: string;
  maps_embed_url: string;
  instagram_url: string;
  youtube_url: string;
  facebook_url: string;
  tiktok_url: string;
  stats_students: number;
  stats_teachers: number;
  stats_alumni: number;
  stats_achievements: number;
  updated_at?: string;
}

export interface HeroSlider {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  image_url: string;
  cta_label: string;
  cta_link: string;
  secondary_cta_label: string;
  secondary_cta_link: string;
  sort_order: number;
  is_active: boolean;
}

export interface OrgMember {
  id: number;
  name: string;
  position: string;
  division: string;
  nip: string;
  bio: string;
  photo_url: string;
  parent_id: number | null;
  is_leadership: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface NewsPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_url: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  is_featured: boolean;
  views: number;
  author_id: number;
  author_name: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  type: 'pengumuman' | 'agenda';
  summary: string;
  content: string;
  event_date: string | null;
  event_end_date: string | null;
  location: string;
  attachment_url: string;
  is_pinned: boolean;
  status: 'draft' | 'published';
  created_at: string;
}

export interface Achievement {
  id: number;
  title: string;
  student_name: string;
  category: string;
  level: string;
  rank: string;
  year: number;
  description: string;
  image_url: string;
  is_featured: boolean;
  created_at: string;
}

export interface Extracurricular {
  id: number;
  name: string;
  category: string;
  coach_name: string;
  schedule: string;
  location: string;
  description: string;
  image_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  description: string;
  image_url: string;
  event_date: string | null;
  is_featured: boolean;
  sort_order: number;
}

export interface Facility {
  id: number;
  name: string;
  type: 'fasilitas' | 'program_akademik';
  summary: string;
  description: string;
  highlights: string[];
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface PPDBTimelineItem {
  step: string;
  date_range: string;
  description: string;
}

export interface PPDBPathItem {
  name: string;
  quota: string;
  description: string;
}

export interface PPDBFaqItem {
  question: string;
  answer: string;
}

export interface PPDBInfo {
  id: number;
  academic_year: string;
  is_open: boolean;
  hero_title: string;
  hero_subtitle: string;
  quota: string;
  registration_url: string;
  whatsapp_number: string;
  brochure_url: string;
  requirements: string[];
  timelines: PPDBTimelineItem[];
  paths: PPDBPathItem[];
  faqs: PPDBFaqItem[];
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  admin_note: string;
  created_at: string;
}

export interface HomePayload {
  settings: SchoolSetting;
  sliders: HeroSlider[];
  latest_news: NewsPost[];
  announcements: Announcement[];
  achievements: Achievement[];
  facilities: Facility[];
  gallery: GalleryItem[];
  ppdb: PPDBInfo;
}

export interface DashboardPayload {
  stats: {
    news_total: number;
    news_published: number;
    announcements: number;
    achievements: number;
    gallery: number;
    org_members: number;
    unread_messages: number;
    users: number;
  };
  recent_news: NewsPost[];
  recent_messages: ContactMessage[];
  storage_mode: 'local' | 'supabase';
}
