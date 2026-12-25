import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RecaptchaBox } from './RecaptchaBox';

describe('RecaptchaBox', () => {
  afterEach(() => {
    delete window.grecaptcha;
    vi.restoreAllMocks();
  });

  it('renders nothing when siteKey is empty', () => {
    const { container } = render(<RecaptchaBox siteKey="" onChange={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders widget via window.grecaptcha and forwards token and reset signal', async () => {
    const onChange = vi.fn();
    const resetMock = vi.fn();
    const captured: { cb: ((token: string) => void) | null } = { cb: null };

    window.grecaptcha = {
      ready: (cb) => cb(),
      render: (_el, params) => {
        captured.cb = params.callback;
        return 42;
      },
      reset: resetMock,
    };

    const { rerender } = render(
      <RecaptchaBox siteKey="test-site-key" onChange={onChange} resetSignal={0} />
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Verifikasi Google reCAPTCHA')).toBeInTheDocument();
      expect(captured.cb).not.toBeNull();
    });

    captured.cb?.('token-from-google');
    expect(onChange).toHaveBeenCalledWith('token-from-google');

    rerender(<RecaptchaBox siteKey="test-site-key" onChange={onChange} resetSignal={1} />);
    expect(resetMock).toHaveBeenCalledWith(42);
    expect(onChange).toHaveBeenLastCalledWith('');
  });
});
