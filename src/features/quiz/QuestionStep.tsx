import type { questions } from './data';

type Props = {
  question: typeof questions[number];
  selected: number | undefined;
  canGoBack: boolean;
  onSelect: (option: number) => void;
  onNext: () => void;
  onBack: () => void;
};

export function QuestionStep({ question, selected, canGoBack, onSelect, onNext, onBack }: Props) {
  return <>
    <h2 tabIndex={-1} id="question">{question.title}</h2>
    <div className="answers" role="radiogroup" aria-labelledby="question">
      {question.options.map((label, i) => <label className={`answer${selected === i ? ' selected' : ''}`} key={label}>
        <input type="radio" name={question.id} value={i} checked={selected === i} onChange={() => onSelect(i)} />
        <span>{label}</span>
      </label>)}
    </div>
    <div className="controls">
      {canGoBack && <button type="button" className="button button-back" onClick={onBack}>Назад</button>}
      <button type="button" className="button button-next" disabled={selected === undefined} onClick={onNext}>Далее</button>
    </div>
  </>;
}
