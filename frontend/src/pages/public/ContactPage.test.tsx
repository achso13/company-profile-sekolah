import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

  it('submits contact form and displays confirmation message', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Terima kasih! Pesan Anda telah kami terima.' },
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ContactPage />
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
});
