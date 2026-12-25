import { useRef, useState, type FormEvent } from 'react';
import { channels, type Contact } from './data';
import { validateContact } from './validation';
import { PhoneField } from './PhoneField';

type Props = { contact: Contact; onChange: (value: Contact) => void; onBack: () => void; onComplete: () => void };

export function ContactStep({ contact, onChange, onBack, onComplete }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<ReturnType<typeof validateContact>>(null);
  function update(patch: Partial<Contact>) { setError(null); onChange({ ...contact, ...patch }); }
  function submit(event: FormEvent) {
    event.preventDefault();
    const issue = validateContact(contact);
    setError(issue);
    if (issue) {
      formRef.current?.querySelector<HTMLInputElement>(`input[name="${issue.field}"]`)?.focus();
      return;
    }
    onComplete();
  }
  return <>
    <h2 tabIndex={-1} id="question">Оставьте свои данные, чтобы получить персональный расчёт</h2>
    <form ref={formRef} onSubmit={submit} noValidate>
      <div className="contact-fields">
        <label className="field">Ваше имя
          <input name="name" placeholder="Имя" autoComplete="given-name" required maxLength={80} value={contact.name} onChange={e => update({ name: e.target.value })} aria-invalid={error?.field === 'name'} aria-describedby={error?.field === 'name' ? 'contact-status' : undefined} />
        </label>
        <PhoneField contact={contact} onChange={update} invalid={error?.field === 'phone'} />
      </div>
      <p className="channel-label" id="channel-label">Где вам удобнее получить расчёт?</p>
      <div className="channels" role="radiogroup" aria-labelledby="channel-label" aria-invalid={error?.field === 'channel'} aria-describedby={error?.field === 'channel' ? 'contact-status' : undefined}>
        {channels.map(({ id, label, symbol }) => <label key={id} className={`answer channel${contact.channel === id ? ' selected' : ''}`}>
          <input type="radio" name="channel" value={id} checked={contact.channel === id} onChange={() => update({ channel: id })} required />
          <span className="channel-symbol" aria-hidden="true">{symbol}</span><span>{label}</span>
        </label>)}
      </div>
      <div className="controls">
        <button type="button" className="button button-back" onClick={onBack}>Назад</button>
        <button type="submit" className="button button-next">Получить персональный расчёт</button>
      </div>
      <p className={`demo-note${error ? ' form-error' : ''}`} id="contact-status" role="status">
        {error?.message ?? 'Демонстрационная форма — данные не отправляются.'}
      </p>
    </form>
  </>;
}
