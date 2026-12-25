import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PhoneField } from './PhoneField';
import { emptyContact } from './data';

function Harness() {
  const [contact, setContact] = useState(emptyContact);
  return <>
    <PhoneField contact={contact} invalid={false} onChange={patch => setContact(old => ({ ...old, ...patch }))} />
    <output aria-label="Полный номер">{contact.phone}</output>
  </>;
}
afterEach(cleanup);

it('separates the code, formats the number and allows deleting digits', async () => {
  const user = userEvent.setup();
  render(<Harness />);
  const input = screen.getByLabelText('Номер телефона') as HTMLInputElement;
  await user.type(input, '9991234567');
  expect(input.value).toBe('999 123 45 67');
  expect(screen.getByLabelText('Полный номер').textContent).toBe('+79991234567');
  await user.keyboard('{Backspace}{Backspace}{Backspace}');
  expect(screen.getByLabelText('Полный номер').textContent).toBe('+79991234');
  await user.clear(input);
  expect(screen.getByLabelText('Полный номер').textContent).toBe('');
});

it('switches countries without duplicating the code', async () => {
  const user = userEvent.setup();
  render(<Harness />);
  await user.type(screen.getByLabelText('Номер телефона'), '9991234567');
  await user.selectOptions(screen.getByLabelText('Код страны'), 'GE');
  expect((screen.getByLabelText('Номер телефона') as HTMLInputElement).value).toBe('');
  await user.type(screen.getByLabelText('Номер телефона'), '555123456');
  expect(screen.getByLabelText('Полный номер').textContent).toBe('+995555123456');
});
