import { Hero } from '../components/Hero';
import { Metrics } from '../components/Metrics';
import { HowItWorks } from '../components/HowItWorks';
import { Quiz } from '../features/quiz/Quiz';

export function App() {
  return (
    <main>
      <Hero />
      <div className="content">
        <Metrics />
        <Quiz />
        <HowItWorks />
      </div>
    </main>
  );
}
