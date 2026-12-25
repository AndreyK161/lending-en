import { useEffect, useState } from 'react';
import { campaign } from '../../config/campaign';
import { getDailyCountdown } from './time';

export function Countdown() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const sync = () => setNow(Date.now());
    const interval = window.setInterval(sync, 1000);
    // Correct immediately after a sleeping device or background tab becomes active.
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const { hours, minutes, seconds } = getDailyCountdown(now, campaign.countdown.utcOffsetHours);
  const units = [[hours, 'часов'], [minutes, 'минут'], [seconds, 'секунд']] as const;
  return <div className="timer" role="timer" aria-label={`Демонстрационный таймер акции: ${hours} часов ${minutes} минут ${seconds} секунд`}>
    <div className="timer-caption">{campaign.countdown.label}</div>
    <div className="clock" aria-hidden="true">
      {units.map(([value, label], i) => <div className="clock-pair" key={label}>
        {i > 0 && <i>:</i>}
        <div className="clock-unit"><b>{String(value).padStart(2, '0')}</b><span>{label}</span></div>
      </div>)}
    </div>
  </div>;
}
