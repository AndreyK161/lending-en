import { useRef, useState } from 'react';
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
  const [sending, setSending] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const snapshot = useRef<string | null>(null);
  const busy = useRef(false);
  const [locked, setLocked] = useState(false);
  async function submitLead() {
    if (busy.current) return;
    busy.current = true; setSending(true); setSubmissionError(''); setLocked(true);
    if (!snapshot.current) {
      const attribution = Object.fromEntries([...new URLSearchParams(location.search)].filter(([key]) => /^(utm_\w+|gclid|yclid|fbclid)$/.test(key)));
      snapshot.current = JSON.stringify({ requestId: crypto.randomUUID(), name: contact.name.trim(), phone: contact.phone,
        channel: contact.channel, answers, consent: true, website: '', page: location.origin + location.pathname,
        referrer: document.referrer, attribution });
    }
    try {
      const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: snapshot.current, signal: AbortSignal.timeout(30000) });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        if (response.status === 400 || result.code === 'CRM_API') { snapshot.current = null; setLocked(false); }
        throw new Error(result.error || 'Не удалось подтвердить отправку. Попробуйте ещё раз.');
      }
      complete();
    } catch (error) {
      setSubmissionError(error instanceof Error && error.name === 'Error' ? error.message : 'Нет подтверждения отправки. Повторите попытку — повторная отправка защищена от дублей.');
    } finally { busy.current = false; setSending(false); }
  }
  function complete() {
    setAnswers({});
    setContact(emptyContact());
    setCompleted(true);
  }
  function restart() {
    setAnswers({});
    setContact(emptyContact());
    snapshot.current = null; setLocked(false); setSubmissionError('');
    setStep(0);
    setCompleted(false);
  }
  return { step, question, answers, contact, setContact, completed, selectAnswer, next, back, submitLead, sending, submissionError, locked, restart };
}
