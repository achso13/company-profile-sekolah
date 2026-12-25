interface GrecaptchaV3 {
  ready: (cb: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: GrecaptchaV3;
  }
}

const RECAPTCHA_V3_SCRIPT_ID = 'google-recaptcha-v3-script';
const RECAPTCHA_BADGE_VISIBLE_CLASS = 'recaptcha-badge-visible';
let activeRecaptchaPages = 0;

export function acquireRecaptchaBadge(): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  activeRecaptchaPages += 1;
  document.body.classList.add(RECAPTCHA_BADGE_VISIBLE_CLASS);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeRecaptchaPages = Math.max(0, activeRecaptchaPages - 1);
    if (activeRecaptchaPages === 0) {
      document.body.classList.remove(RECAPTCHA_BADGE_VISIBLE_CLASS);
    }
  };
}

export function loadRecaptchaV3Script(siteKey: string): Promise<GrecaptchaV3> {
  const trimmedKey = siteKey.trim();
  if (!trimmedKey) {
    return Promise.reject(new Error('Site key reCAPTCHA tidak tersedia'));
  }
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
    return Promise.resolve(window.grecaptcha);
  }

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(RECAPTCHA_V3_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      const onReady = () => {
        if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
          resolve(window.grecaptcha);
        } else {
          reject(new Error('Google reCAPTCHA v3 gagal diinisialisasi'));
        }
      };
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Gagal memuat skrip Google reCAPTCHA v3')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = RECAPTCHA_V3_SCRIPT_ID;
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(trimmedKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
        resolve(window.grecaptcha);
      } else {
        reject(new Error('Google reCAPTCHA v3 tidak tersedia'));
      }
    };
    script.onerror = () => reject(new Error('Gagal memuat skrip Google reCAPTCHA v3'));
    document.body.appendChild(script);
  });
}

export function preloadRecaptchaV3(siteKey: string): void {
  if (!siteKey.trim()) return;
  loadRecaptchaV3Script(siteKey).catch(() => {
    // Error will be surfaced cleanly when executeRecaptchaV3 runs on submit
  });
}

export async function executeRecaptchaV3(siteKey: string, action: string): Promise<string> {
  const trimmedKey = siteKey.trim();
  if (!trimmedKey) return '';

  const grecaptcha = await loadRecaptchaV3Script(trimmedKey);
  return new Promise<string>((resolve, reject) => {
    grecaptcha.ready(() => {
      grecaptcha
        .execute(trimmedKey, { action })
        .then((token) => {
          if (!token) {
            reject(new Error('Token Google reCAPTCHA v3 kosong'));
          } else {
            resolve(token);
          }
        })
        .catch(() => reject(new Error('Gagal memverifikasi Google reCAPTCHA v3')));
    });
  });
}
