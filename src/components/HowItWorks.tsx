import { campaign } from '../config/campaign';
import '../styles/sections.css';

export function HowItWorks() {
  return <section className="how" aria-labelledby="how-title">
    <h2 id="how-title">Как получить новогоднюю скидку?</h2>
    <div className="steps">
      {campaign.steps.map(({ icon, title, text }) => <article key={title}>
        <span className="step-icon" aria-hidden="true">{icon}</span>
        <h3>{title}</h3><p>{text}</p>
      </article>)}
    </div>
  </section>;
}
