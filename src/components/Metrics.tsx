import { campaign } from '../config/campaign';
import '../styles/sections.css';

export function Metrics() {
  return <section className="metrics" aria-label="Наш опыт">
    {campaign.metrics.map(({ value, label }) => (
      <div className="metric" key={label}><strong>{value}</strong><span>{label}</span></div>
    ))}
  </section>;
}
