import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../../services/api';
import { ContactPage } from './ContactPage';

vi.mock('../../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('ContactPage', () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
  });

  afterEach(() => {
    delete window.grecaptcha;
  });

  it('submits contact form cleanly when reCAPTCHA is not configured (local dev mode)', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Terima kasih! Pesan Anda telah kami terima.' },
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ContactPage recaptchaSiteKey="" />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('Nama Anda'), 'Siti Aminah');
    await user.type(screen.getByPlaceholderText('nama@email.com'), 'siti@example.com');
    await user.type(screen.getByPlaceholderText('08xxxxxxxxxx'), '081234567890');
    await user.type(screen.getByPlaceholderText(/Informasi PPDB/i), 'Jadwal Open House');
    await user.type(
      screen.getByPlaceholderText(/Tuliskan pertanyaan/i),
      'Halo, kapan jadwal open house untuk calon siswa baru?'
    );

    await user.click(screen.getByRole('button', { name: /Kirim Pesan/i }));

    await waitFor(() => {
      expect(screen.getByText(/Terima kasih! Pesan Anda telah kami terima/i)).toBeInTheDocument();
    });

    expect(api.post).toHaveBeenCalledWith('/public/contact', {
      name: 'Siti Aminah',
      email: 'siti@example.com',
      phone: '081234567890',
      subject: 'Jadwal Open House',
      message: 'Halo, kapan jadwal open house untuk calon siswa baru?',
    });
  });

  it('requires Google reCAPTCHA verification when site key is configured and sends token', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Pesan terkirim dengan verifikasi reCAPTCHA.' },
    });

    const captcha: { cb: ((token: string) => void) | null } = { cb: null };
    const resetMock = vi.fn();
    window.grecaptcha = {
      ready: (cb) => cb(),
      render: (_el, params) => {
        captcha.cb = params.callback;
        return 1;
      },
      reset: resetMock,
    };

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ContactPage recaptchaSiteKey="site-key-123" />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('Nama Anda'), 'Budi Santoso');
    await user.type(screen.getByPlaceholderText('nama@email.com'), 'budi@example.com');
    await user.type(screen.getByPlaceholderText(/Informasi PPDB/i), 'Info Beasiswa');
    await user.type(
      screen.getByPlaceholderText(/Tuliskan pertanyaan/i),
      'Apakah beasiswa prestasi tersedia untuk pendaftar luar kota?'
    );

    // Attempt submit before solving reCAPTCHA -> blocked with clear error
    await user.click(screen.getByRole('button', { name: /Kirim Pesan/i }));
    expect(
      screen.getByText(/Mohon selesaikan verifikasi Google reCAPTCHA terlebih dahulu/i)
    ).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();

    // Simulate reCAPTCHA verified callback -> submits with recaptcha_token
    await waitFor(() => expect(captcha.cb).not.toBeNull());
    act(() => {
      captcha.cb?.('verified-token-xyz');
    });

    await user.click(screen.getByRole('button', { name: /Kirim Pesan/i }));

    await waitFor(() => {
      expect(screen.getByText(/Pesan terkirim dengan verifikasi reCAPTCHA/i)).toBeInTheDocument();
    });

    expect(api.post).toHaveBeenCalledWith('/public/contact', {
      name: 'Budi Santoso',
      email: 'budi@example.com',
      phone: '',
      subject: 'Info Beasiswa',
      message: 'Apakah beasiswa prestasi tersedia untuk pendaftar luar kota?',
      recaptcha_token: 'verified-token-xyz',
    });
    expect(resetMock).toHaveBeenCalledWith(1);
  });
});
