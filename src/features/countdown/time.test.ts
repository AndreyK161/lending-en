import { describe, expect, it } from 'vitest';
import { getDailyCountdown } from './time';

describe('Moscow daily countdown', () => {
  it('resets at Moscow midnight', () => {
    expect(getDailyCountdown(Date.parse('2026-12-24T21:00:00Z'), 3)).toEqual({ hours: 24, minutes: 0, seconds: 0 });
    expect(getDailyCountdown(Date.parse('2026-12-24T20:59:59Z'), 3)).toEqual({ hours: 0, minutes: 0, seconds: 1 });
  });
  it('computes the remaining hours and minutes', () => {
    expect(getDailyCountdown(Date.parse('2026-12-24T09:30:00Z'), 3)).toEqual({ hours: 11, minutes: 30, seconds: 0 });
  });
});
