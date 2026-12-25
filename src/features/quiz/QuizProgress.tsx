import { questions } from './data';

export function QuizProgress({ step }: { step: number }) {
  return <>
    <div className="quiz-head"><span>Персональный расчёт</span>
      <strong>{step === questions.length ? 'Финальный шаг' : `Вопрос ${step + 1} из ${questions.length}`}</strong>
    </div>
    <div className="progress" role="progressbar" aria-label="Прогресс квиза" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step}>
      {questions.map((question, i) => <span key={question.id} className={i <= step ? 'done' : undefined} />)}
    </div>
  </>;
}
