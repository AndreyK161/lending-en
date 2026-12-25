import { campaign } from '../config/campaign';
import { Countdown } from '../features/countdown/Countdown';
import '../styles/hero.css';

export function Hero() {
  const { identity, location, offer, headline, lead } = campaign;
  return (
    <section className="hero">
      <div className="gift-art" aria-hidden="true" />
      <div className="snow-art" aria-hidden="true" />
      {['❄', '❄', '✦', '❄'].map((symbol, i) => (
        <div key={i} className={`star star-${i + 1}`} aria-hidden="true">{symbol}</div>
      ))}
      <header className="topbar">
        <div className="identity">{identity}</div>
        <div className="location"><span className="pin" aria-hidden="true" /><span>{location}</span></div>
      </header>
      <div className="pitch">
        <p className="offer">{offer.prefix} <strong>{offer.amount}</strong> {offer.suffix}</p>
        <h1>{headline.prefix} <span>{headline.accent}</span><br className="desktop-break" /> {headline.suffix}</h1>
        <p className="lead">{lead}</p>
        <Countdown />
      </div>
    </section>
  );
}
