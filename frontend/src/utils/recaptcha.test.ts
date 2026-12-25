import { afterEach, describe, expect, it, vi } from 'vitest';
import { acquireRecaptchaBadge, executeRecaptchaV3 } from './recaptcha';

describe('executeRecaptchaV3', () => {
  afterEach(() => {
    delete window.grecaptcha;
    vi.restoreAllMocks();
  });

  it('returns empty string when siteKey is not configured', async () => {
    const token = await executeRecaptchaV3('', 'contact');
    expect(token).toBe('');
  });

  it('executes grecaptcha v3 with siteKey and action and returns token', async () => {
    const executeMock = vi.fn().mockResolvedValue('v3-token-abc');
    window.grecaptcha = {
      ready: (cb) => cb(),
      execute: executeMock,
    };

    const token = await executeRecaptchaV3('site-key-v3', 'login');
    expect(token).toBe('v3-token-abc');
    expect(executeMock).toHaveBeenCalledWith('site-key-v3', { action: 'login' });
  });
});

describe('acquireRecaptchaBadge', () => {
  afterEach(() => {
    document.body.classList.remove('recaptcha-badge-visible');
  });

  it('adds recaptcha-badge-visible class while active and removes it when released', () => {
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);

    const release = acquireRecaptchaBadge();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(true);

    release();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);
  });

  it('reference-counts overlapping acquires and ignores duplicate releases', () => {
    const releaseFirst = acquireRecaptchaBadge();
    const releaseSecond = acquireRecaptchaBadge();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(true);

    releaseFirst();
    releaseFirst();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(true);

    releaseSecond();
    expect(document.body.classList.contains('recaptcha-badge-visible')).toBe(false);
  });
});
