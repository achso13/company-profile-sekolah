import { render, screen, waitFor } from '@testing-library/react';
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

  it('submits contact form cleanly when reCAPTCHA v3 is not configured (local dev mode)', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Terima kasih! Pesan Anda telah kami terima.' },
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ContactPage recaptchaSiteKey="" />
      </MemoryRouter>
    );

    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);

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

  it('executes Google reCAPTCHA v3 invisibly with action contact when site key is configured', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Pesan terkirim dengan verifikasi reCAPTCHA v3.' },
    });

    const executeMock = vi.fn().mockResolvedValue('v3-contact-token-xyz');
    window.grecaptcha = {
      ready: (cb) => cb(),
      execute: executeMock,
    };

    const user = userEvent.setup();
    const { unmount } = render(
      <MemoryRouter>
        <ContactPage recaptchaSiteKey="site-key-v3-123" />
      </MemoryRouter>
    );

    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(true);
    expect(screen.getByText(/Dilindungi oleh Google reCAPTCHA v3/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Nama Anda'), 'Budi Santoso');
    await user.type(screen.getByPlaceholderText('nama@email.com'), 'budi@example.com');
    await user.type(screen.getByPlaceholderText(/Informasi PPDB/i), 'Info Beasiswa');
    await user.type(
      screen.getByPlaceholderText(/Tuliskan pertanyaan/i),
      'Apakah beasiswa prestasi tersedia untuk pendaftar luar kota?'
    );

    await user.click(screen.getByRole('button', { name: /Kirim Pesan/i }));

    await waitFor(() => {
      expect(screen.getByText(/Pesan terkirim dengan verifikasi reCAPTCHA v3/i)).toBeInTheDocument();
    });

    expect(executeMock).toHaveBeenCalledWith('site-key-v3-123', { action: 'contact' });
    expect(api.post).toHaveBeenCalledWith('/public/contact', {
      name: 'Budi Santoso',
      email: 'budi@example.com',
      phone: '',
      subject: 'Info Beasiswa',
      message: 'Apakah beasiswa prestasi tersedia untuk pendaftar luar kota?',
      recaptcha_token: 'v3-contact-token-xyz',
    });

    unmount();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);
  });
});
