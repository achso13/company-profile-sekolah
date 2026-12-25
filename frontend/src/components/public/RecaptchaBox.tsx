import React, { useEffect, useRef, useState } from 'react';

interface GrecaptchaInstance {
  ready: (cb: () => void) => void;
  render: (
    container: HTMLElement,
    params: {
      sitekey: string;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
    }
  ) => number;
  reset: (widgetId?: number) => void;
}

declare global {
  interface Window {
    grecaptcha?: GrecaptchaInstance;
  }
}

const RECAPTCHA_SCRIPT_ID = 'google-recaptcha-v2-script';

function loadRecaptchaScript(): Promise<GrecaptchaInstance> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.grecaptcha && typeof window.grecaptcha.ready === 'function') {
    return Promise.resolve(window.grecaptcha);
  }

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(RECAPTCHA_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      const checkReady = () => {
        if (window.grecaptcha && typeof window.grecaptcha.ready === 'function') {
          resolve(window.grecaptcha);
        } else {
          reject(new Error('Google reCAPTCHA gagal diinisialisasi'));
        }
      };
      existing.addEventListener('load', checkReady, { once: true });
      existing.addEventListener('error', () => reject(new Error('Gagal memuat skrip reCAPTCHA')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = RECAPTCHA_SCRIPT_ID;
    script.src = 'https://www.google.com/recaptcha/api.js?render=explicit&hl=id';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.grecaptcha && typeof window.grecaptcha.ready === 'function') {
        resolve(window.grecaptcha);
      } else {
        reject(new Error('Google reCAPTCHA tidak tersedia'));
      }
    };
    script.onerror = () => reject(new Error('Gagal memuat skrip Google reCAPTCHA'));
    document.body.appendChild(script);
  });
}

interface RecaptchaBoxProps {
  siteKey: string;
  onChange: (token: string) => void;
  resetSignal?: number;
}

export const RecaptchaBox: React.FC<RecaptchaBoxProps> = ({
  siteKey,
  onChange,
  resetSignal = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;

    loadRecaptchaScript()
      .then((grecaptcha) => {
        if (cancelled || !containerRef.current) return;
        grecaptcha.ready(() => {
          if (cancelled || !containerRef.current || widgetIdRef.current !== null) return;
          widgetIdRef.current = grecaptcha.render(containerRef.current, {
            sitekey: siteKey,
            callback: (token: string) => onChangeRef.current(token),
            'expired-callback': () => onChangeRef.current(''),
            'error-callback': () => onChangeRef.current(''),
          });
          setStatus('ready');
        });
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.grecaptcha) {
      window.grecaptcha.reset(widgetIdRef.current);
      onChangeRef.current('');
    }
  }, [resetSignal]);

  if (!siteKey) return null;

  return (
    <div className="min-h-[78px]" aria-label="Verifikasi Google reCAPTCHA">
      {status === 'loading' && (
        <div className="flex min-h-[78px] max-w-[304px] items-center rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs text-slate-600">
          Memuat verifikasi keamanan Google reCAPTCHA...
        </div>
      )}
      {status === 'error' && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          Gagal memuat Google reCAPTCHA. Muat ulang halaman atau nonaktifkan pemblokir skrip pada browser Anda.
        </div>
      )}
      <div ref={containerRef} className={status === 'ready' ? 'block' : 'hidden'} />
    </div>
  );
};
