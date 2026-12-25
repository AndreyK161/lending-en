export function SuccessStep({ onRestart }: { onRestart: () => void }) {
  return <div className="success">
    <span className="step-icon" aria-hidden="true">✓</span>
    <h2 tabIndex={-1} id="question">Квиз пройден!</h2>
    <p>Демонстрация завершена. В рабочей версии специалист получит ответы и свяжется с вами выбранным способом. Сейчас данные не отправлены.</p>
    <button className="button" onClick={onRestart}>Пройти заново</button>
  </div>;
}
