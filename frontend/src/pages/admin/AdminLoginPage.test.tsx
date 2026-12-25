import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

  afterEach(() => {
    delete window.grecaptcha;
  });

  it('fills demo Super Admin credentials and submits login form without reCAPTCHA in local dev', async () => {
    mockLogin.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AdminLoginPage recaptchaSiteKey="" />
      </MemoryRouter>
    );

    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);
    expect(screen.getByRole('heading', { name: /Masuk ke Portal CMS/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Isi Super Admin/i }));
    await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard CMS/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('admin@smanusantara.sch.id', 'admin123', undefined);
    });
  });

  it('executes Google reCAPTCHA v3 invisibly with action login when site key is configured', async () => {
    mockLogin.mockResolvedValue(undefined);
    const executeMock = vi.fn().mockResolvedValue('v3-login-token-789');
    window.grecaptcha = {
      ready: (cb) => cb(),
      execute: executeMock,
    };

    const user = userEvent.setup();
    const { unmount } = render(
      <MemoryRouter>
        <AdminLoginPage recaptchaSiteKey="site-key-v3-login" />
      </MemoryRouter>
    );

    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(true);
    expect(screen.getByText(/Dilindungi oleh Google reCAPTCHA v3/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Isi Super Admin/i }));
    await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard CMS/i }));

    await waitFor(() => {
      expect(executeMock).toHaveBeenCalledWith('site-key-v3-login', { action: 'login' });
      expect(mockLogin).toHaveBeenCalledWith(
        'admin@smanusantara.sch.id',
        'admin123',
        'v3-login-token-789'
      );
    });

    unmount();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);
  });
});
