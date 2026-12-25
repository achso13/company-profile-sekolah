import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminLayout } from './AdminLayout';

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Admin Sekolah', email: 'admin@test.sch.id', role: 'super_admin', is_active: true },
    logout: vi.fn(),
    login: vi.fn(),
    loading: false,
    token: 'tok',
    refreshUser: vi.fn(),
  }),
}));

describe('AdminLayout', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false, // simulate mobile/tablet viewport (< lg)
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('shows labeled Menu trigger on narrow screens and opens CMS navigation drawer', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<div>Konten Dashboard</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    const menuBtn = screen.getByRole('button', { name: /Buka menu CMS/i });
    expect(menuBtn).toBeInTheDocument();
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuBtn);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Berita Sekolah')).toBeInTheDocument();
    expect(screen.getByText('Kotak Masuk Pesan')).toBeInTheDocument();
  });
});
