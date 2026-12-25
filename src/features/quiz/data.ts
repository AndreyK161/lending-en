import type { CountryCode } from 'libphonenumber-js';

import questionData from './questions.json';
export const questions = questionData;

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
