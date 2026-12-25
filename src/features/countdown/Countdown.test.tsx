import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Countdown } from './Countdown';

afterEach(() => { cleanup(); vi.useRealTimers(); });

it('ticks across Moscow midnight, resets daily and does not reset on remount', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-24T20:59:58Z'));
  const view = render(<Countdown />);
  expect(screen.getByRole('timer').getAttribute('aria-label')).toContain('0 часов 0 минут 2 секунд');
  act(() => { vi.advanceTimersByTime(1000); });
  expect(screen.getByRole('timer').getAttribute('aria-label')).toContain('0 часов 0 минут 1 секунд');
  act(() => { vi.advanceTimersByTime(1000); });
  expect(screen.getByRole('timer').getAttribute('aria-label')).toContain('24 часов 0 минут 0 секунд');
  act(() => { vi.advanceTimersByTime(1000); });
  expect(screen.getByRole('timer').getAttribute('aria-label')).toContain('23 часов 59 минут 59 секунд');
  view.unmount();
  render(<Countdown />);
  expect(screen.getByRole('timer').getAttribute('aria-label')).toContain('23 часов 59 минут 59 секунд');
  cleanup();
  expect(vi.getTimerCount()).toBe(0);
});
