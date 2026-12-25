import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminLoginPage } from './AdminLoginPage';

const mockLogin = vi.fn();

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    login: mockLogin,
    logout: vi.fn(),
    loading: false,
    token: null,
    refreshUser: vi.fn(),
  }),
}));

describe('AdminLoginPage', () => {
  beforeEach(() => {
    mockLogin.mockReset();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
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

  it('fills demo Super Admin credentials and submits login form', async () => {
    mockLogin.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AdminLoginPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Masuk ke Portal CMS/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Isi Super Admin/i }));
    await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard CMS/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('admin@smanusantara.sch.id', 'admin123');
    });
  });
});
