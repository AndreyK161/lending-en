import { useState } from 'react';
import { emptyContact, questions, type Answers, type Contact } from './data';

export function useQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [completed, setCompleted] = useState(false);
  const question = questions[step];

  function selectAnswer(option: number) {
    if (!question || option < 0 || option >= question.options.length) return;
    setAnswers(previous => ({ ...previous, [question.id]: option }));
  }
  function next() {
    if (question && answers[question.id] !== undefined) setStep(step + 1);
  }
  function back() { setStep(previous => Math.max(0, previous - 1)); }
  function completeDemo() {
    setAnswers({});
    setContact(emptyContact());
    setCompleted(true);
  }
  function restart() {
    setAnswers({});
    setContact(emptyContact());
    setStep(0);
    setCompleted(false);
  }
  return { step, question, answers, contact, setContact, completed, selectAnswer, next, back, completeDemo, restart };
}
