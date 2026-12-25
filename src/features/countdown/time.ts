const DAY_MS = 86_400_000;

export function getDailyCountdown(now: number, utcOffsetHours: number) {
  const elapsed = ((now + utcOffsetHours * 3_600_000) % DAY_MS + DAY_MS) % DAY_MS;
  const total = Math.ceil((DAY_MS - elapsed) / 1000);
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
