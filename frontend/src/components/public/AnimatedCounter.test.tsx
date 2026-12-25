import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnimatedCounter } from './AnimatedCounter';

describe('AnimatedCounter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('animates from 0 to formatted target value with suffix', () => {
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      return window.setTimeout(() => cb(now), 16) as unknown as number;
    });

    render(<AnimatedCounter value={8500} suffix="+" durationMs={600} />);
    expect(screen.getByText('0+')).toBeInTheDocument();

    act(() => {
      now = 300;
      vi.advanceTimersByTime(16);
    });
    expect(screen.queryByText('0+')).not.toBeInTheDocument();

    act(() => {
      now = 700;
      vi.advanceTimersByTime(16);
    });
    expect(screen.getByText('8.500+')).toBeInTheDocument();
  });

  it('renders final value immediately when prefers-reduced-motion is enabled and supports unformatted years', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    render(<AnimatedCounter value={1988} format={false} />);
    expect(screen.getByText('1988')).toBeInTheDocument();
  });
});
