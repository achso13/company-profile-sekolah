import { describe, expect, it } from 'vitest';
import { buildWhatsappURL, formatDateID, formatNumber } from './format';

describe('format utilities', () => {
  it('formats Indonesian dates and handles empty/invalid values', () => {
    expect(formatDateID('2026-08-17T00:00:00Z')).toBe('17 Agustus 2026');
    expect(formatDateID(null)).toBe('-');
    expect(formatDateID('not-a-date')).toBe('-');
  });

  it('formats numbers with Indonesian locale separators', () => {
    expect(formatNumber(8500)).toBe('8.500');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(undefined)).toBe('0');
  });

  it('normalizes WhatsApp numbers and encodes prefilled message', () => {
    expect(buildWhatsappURL('0812-3456-7890', 'Halo PPDB')).toBe(
      'https://wa.me/6281234567890?text=Halo%20PPDB'
    );
    expect(buildWhatsappURL('6281234567890')).toBe('https://wa.me/6281234567890');
    expect(buildWhatsappURL('')).toBe('#');
  });
});
