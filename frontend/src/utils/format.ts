import dayjs from 'dayjs';
import 'dayjs/locale/id';

dayjs.locale('id');

export function formatDateID(dateStr?: string | null, format = 'DD MMMM YYYY'): string {
  if (!dateStr) return '-';
  const d = dayjs(dateStr);
  return d.isValid() ? d.format(format) : '-';
}

export function formatNumber(n?: number): string {
  if (typeof n !== 'number') return '0';
  return new Intl.NumberFormat('id-ID').format(n);
}

export function buildWhatsappURL(phone?: string, text?: string): string {
  const digits = (phone || '').replace(/[^0-9]/g, '');
  if (!digits) return '#';
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${normalized}${query}`;
}
