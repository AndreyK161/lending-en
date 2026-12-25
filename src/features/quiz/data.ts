import type { CountryCode } from 'libphonenumber-js';

export const questions = [
  { id: 'debt', title: 'Какая у вас общая сумма задолженности?', options: ['До 350 000 ₽', 'От 350 000 до 500 000 ₽', 'От 500 000 до 1 000 000 ₽', 'Более 1 000 000 ₽'] },
  { id: 'citizenship', title: 'У вас есть гражданство Российской Федерации?', options: ['Да', 'Нет'] },
  { id: 'jurisdiction', title: 'Ваши долговые обязательства возникли в России?', options: ['Да', 'Нет', 'Есть долги и в России, и за рубежом'] },
  { id: 'concern', title: 'Что сейчас беспокоит вас больше всего?', options: ['Не справляюсь с ежемесячными платежами', 'Звонки и давление коллекторов', 'Аресты счетов и списания денег приставами', 'Растущие долги и проценты', 'Другое'] },
] as const;

export const channels = [
  { id: 'phone', label: 'По телефону', symbol: '☎' },
  { id: 'telegram', label: 'В Telegram', symbol: '➤' },
  { id: 'whatsapp', label: 'В WhatsApp', symbol: '◉' },
  { id: 'max', label: 'В MAX', symbol: '●' },
] as const;

export type ChannelId = typeof channels[number]['id'];
export type QuestionId = typeof questions[number]['id'];
export type Answers = Partial<Record<QuestionId, number>>;
export interface Contact { name: string; country: CountryCode; phone: string; channel: ChannelId | null }
export const emptyContact = (): Contact => ({ name: '', country: 'RU', phone: '', channel: null });
