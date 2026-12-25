import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import type { SchoolSetting } from '../types';

const DEFAULT_SETTINGS: SchoolSetting = {
  id: 1,
  school_name: 'SMA Nusantara Mandiri',
  short_name: 'SMA Nusantara',
  tagline: 'Unggul dalam Prestasi, Mulia dalam Karakter, Siap Menuju Masa Depan Global',
  logo_url: '',
  accreditation: 'Akreditasi A (Unggul)',
  founded_year: 1988,
  principal_name: 'Dr. H. Ahmad Fauzi, M.Pd.',
  principal_title: 'Kepala Sekolah',
  principal_photo_url: '',
  principal_message: '',
  about_history: '',
  vision: '',
  missions: [],
  core_values: [],
  address: 'Jl. Pendidikan Raya No. 45, Jakarta Selatan',
  phone: '(021) 720-4589',
  whatsapp: '6281234567890',
  email: 'info@smanusantara.sch.id',
  operational_hours: 'Senin – Jumat: 07.00 – 15.30 WIB',
  maps_embed_url: '',
  instagram_url: '',
  youtube_url: '',
  facebook_url: '',
  tiktok_url: '',
  stats_students: 1120,
  stats_teachers: 78,
  stats_alumni: 8500,
  stats_achievements: 245,
};

interface SettingsContextValue {
  settings: SchoolSetting;
  loading: boolean;
  reloadSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  reloadSettings: async () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SchoolSetting>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const reloadSettings = async () => {
    try {
      const { data } = await api.get<SchoolSetting>('/public/settings');
      if (data && data.school_name) {
        setSettings(data);
        document.title = `${data.school_name} — Portal Resmi Sekolah`;
      }
    } catch {
      // Keep default fallback settings if API is waking up
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reloadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, reloadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings() {
  return useContext(SettingsContext);
}
