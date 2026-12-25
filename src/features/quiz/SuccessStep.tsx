export function SuccessStep({ onRestart }: { onRestart: () => void }) {
  return <div className="success">
    <span className="step-icon" aria-hidden="true">✓</span>
    <h2 tabIndex={-1} id="question">Заявка отправлена!</h2>
    <p>Ваши ответы переданы специалисту. Он свяжется с вами выбранным способом и подготовит персональный расчёт.</p>
    <button className="button" onClick={onRestart}>Пройти заново</button>
  </div>;
}
