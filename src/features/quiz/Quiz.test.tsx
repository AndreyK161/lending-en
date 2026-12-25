import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Quiz } from './Quiz';
import { questions } from './data';

afterEach(cleanup);

describe('quiz flow', () => {
  it('requires an answer and preserves it when returning', async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    expect((screen.getByRole('button', { name: 'Далее' }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByLabelText(questions[0].options[1]));
    await user.click(screen.getByRole('button', { name: 'Далее' }));
    expect(document.activeElement?.textContent).toBe(questions[1].title);
    await user.click(screen.getByRole('button', { name: 'Назад' }));
    expect((screen.getByLabelText(questions[0].options[1]) as HTMLInputElement).checked).toBe(true);
  });

  it('validates contacts, preserves drafts and clears all data after completion', async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    for (const question of questions) {
      await user.click(screen.getByLabelText(question.options[0]));
      await user.click(screen.getByRole('button', { name: 'Далее' }));
    }
    const submit = () => user.click(screen.getByRole('button', { name: 'Получить персональный расчёт' }));
    await submit();
    expect(screen.getByRole('status').textContent).toBe('Укажите ваше имя.');
    await user.type(screen.getByLabelText('Ваше имя'), 'Тест');
    await submit();
    expect(document.activeElement).toBe(screen.getByLabelText('Номер телефона'));
    await user.type(screen.getByLabelText('Номер телефона'), '9991234567');
    await submit();
    expect(screen.getByRole('status').textContent).toBe('Выберите удобный способ связи.');
    await user.click(screen.getByRole('radio', { name: 'В Telegram' }));
    await user.click(screen.getByRole('button', { name: 'Назад' }));
    await user.click(screen.getByRole('button', { name: 'Далее' }));
    expect((screen.getByLabelText('Ваше имя') as HTMLInputElement).value).toBe('Тест');
    expect((screen.getByRole('radio', { name: 'В Telegram' }) as HTMLInputElement).checked).toBe(true);
    await submit();
    expect(screen.getByRole('heading', { name: 'Квиз пройден!' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Пройти заново' }));
    expect((screen.getByRole('button', { name: 'Далее' }) as HTMLButtonElement).disabled).toBe(true);
    for (const question of questions) {
      await user.click(screen.getByLabelText(question.options[0]));
      await user.click(screen.getByRole('button', { name: 'Далее' }));
    }
    expect((screen.getByLabelText('Ваше имя') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Номер телефона') as HTMLInputElement).value).toBe('');
    expect((screen.getByRole('radio', { name: 'В Telegram' }) as HTMLInputElement).checked).toBe(false);
  });
});
