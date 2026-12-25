import { afterEach, describe, expect, it, vi } from 'vitest';
import { executeRecaptchaV3 } from './recaptcha';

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
