import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../../services/api';
import { OrgChartPage } from './OrgChartPage';

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
  },
}));

const MOCK_MEMBERS = [
  {
    id: 1,
    name: 'Dr. Ahmad Fauzi',
    position: 'Kepala Sekolah',
    division: 'Pimpinan',
    nip: '19720514',
    bio: 'Kepala sekolah',
    photo_url: '',
    parent_id: null,
    is_leadership: true,
    sort_order: 1,
    is_active: true,
  },
  {
    id: 2,
    name: 'Dra. Siti Rahmawati',
    position: 'Wakasek Kurikulum',
    division: 'Pimpinan',
    nip: '19760821',
    bio: 'Wakasek',
    photo_url: '',
    parent_id: 1,
    is_leadership: true,
    sort_order: 2,
    is_active: true,
  },
  {
    id: 3,
    name: 'Bambang Suryono',
    position: 'Guru Matematika',
    division: 'Guru MIPA',
    nip: '19740112',
    bio: 'Pembina olimpiade',
    photo_url: '',
    parent_id: null,
    is_leadership: false,
    sort_order: 3,
    is_active: true,
  },
];

describe('OrgChartPage', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockResolvedValue({ data: MOCK_MEMBERS });
  });

  it('renders leadership hierarchy and filters staff directory by division and search', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OrgChartPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Dr. Ahmad Fauzi').length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText('Bambang Suryono')).toBeInTheDocument();

    // Filter by division "Guru MIPA"
    await user.click(screen.getByRole('button', { name: 'Guru MIPA' }));
    expect(screen.getByText('Bambang Suryono')).toBeInTheDocument();

    // Search for non-existent staff
    const searchInput = screen.getByPlaceholderText(/Cari nama atau jabatan/i);
    await user.type(searchInput, 'TidakAda');
    expect(screen.getByText(/Tidak ditemukan data guru atau staf/i)).toBeInTheDocument();
  });
});
