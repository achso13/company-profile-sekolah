import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HeroSliderSection } from './HeroSliderSection';
import type { HeroSlider } from '../../types';

const MOCK_SLIDERS: HeroSlider[] = [
  {
    id: 1,
    badge: 'Akreditasi A',
    title: 'Slide Pertama Sekolah Unggul',
    subtitle: 'Subjudul slide pertama',
    image_url: 'https://example.com/slide1.jpg',
    cta_label: 'Info PPDB',
    cta_link: '/ppdb',
    secondary_cta_label: 'Profil',
    secondary_cta_link: '/tentang',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 2,
    badge: 'Riset STEM',
    title: 'Slide Kedua Inovasi Sains',
    subtitle: 'Subjudul slide kedua',
    image_url: 'https://example.com/slide2.jpg',
    cta_label: 'Fasilitas',
    cta_link: '/fasilitas',
    secondary_cta_label: '',
    secondary_cta_link: '',
    sort_order: 2,
    is_active: true,
  },
];

describe('HeroSliderSection', () => {
  it('renders fallback heading when sliders list is empty', () => {
    render(
      <MemoryRouter>
        <HeroSliderSection sliders={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText(/Selamat Datang di Portal Resmi Sekolah/i)).toBeInTheDocument();
  });

  it('renders first slide and navigates to next slide on click', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HeroSliderSection sliders={MOCK_SLIDERS} />
      </MemoryRouter>
    );

    expect(screen.getByText('Slide Pertama Sekolah Unggul')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Info PPDB/i })).toHaveAttribute('href', '/ppdb');

    await user.click(screen.getByLabelText('Slide berikutnya'));
    expect(screen.getByText('Slide Kedua Inovasi Sains')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Slide sebelumnya'));
    expect(screen.getByText('Slide Pertama Sekolah Unggul')).toBeInTheDocument();

    // Pause / Play control toggles aria-pressed cleanly (R-39)
    const pauseBtn = screen.getByRole('button', { name: /Jeda slide otomatis/i });
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(pauseBtn);
    expect(screen.getByRole('button', { name: /Putar slide otomatis/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});
