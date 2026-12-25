import { useEffect, useRef } from 'react';
import { useQuiz } from './useQuiz';
import { QuizProgress } from './QuizProgress';
import { QuestionStep } from './QuestionStep';
import { ContactStep } from './ContactStep';
import { SuccessStep } from './SuccessStep';
import './quiz.css';

export function Quiz() {
  const quiz = useQuiz();
  const sectionRef = useRef<HTMLElement>(null);
  const previousView = useRef('0:false');
  useEffect(() => {
    const view = `${quiz.step}:${quiz.completed}`;
    if (view === previousView.current) return;
    previousView.current = view;
    sectionRef.current?.querySelector<HTMLElement>('#question')?.focus({ preventScroll: true });
    if (window.innerWidth <= 540 && sectionRef.current && sectionRef.current.getBoundingClientRect().top < 0) {
      sectionRef.current.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }, [quiz.step, quiz.completed]);

  return <section className="quiz" id="quiz" aria-label="Персональный расчёт" ref={sectionRef}>
    {quiz.completed ? <SuccessStep onRestart={quiz.restart} /> : <>
      <QuizProgress step={quiz.step} />
      {quiz.question ? <QuestionStep key={quiz.question.id} question={quiz.question} selected={quiz.answers[quiz.question.id]} canGoBack={quiz.step > 0} onSelect={quiz.selectAnswer} onNext={quiz.next} onBack={quiz.back} />
        : <ContactStep contact={quiz.contact} onChange={quiz.setContact} onBack={quiz.back} onComplete={quiz.submitLead} sending={quiz.sending} submissionError={quiz.submissionError} locked={quiz.locked} />}
    </>}
  </section>;
}
