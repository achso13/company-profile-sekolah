import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorNoticeProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorNotice: React.FC<ErrorNoticeProps> = ({
  title = 'Data belum dapat dimuat',
  message = 'Koneksi ke server sedang terganggu atau layanan baru saja aktif kembali. Silakan coba muat ulang.',
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 bg-rose-50 px-6 py-5 text-rose-900"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-rose-900">{title}</h3>
            <p className="mt-1 text-sm text-rose-800">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-900 transition hover:bg-rose-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Muat Ulang
          </button>
        )}
      </div>
    </div>
  );
};
