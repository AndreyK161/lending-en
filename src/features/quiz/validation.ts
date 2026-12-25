import { parsePhoneNumberFromString, getCountryCallingCode as getCallingCode } from 'libphonenumber-js';
import type { Contact } from './data';

export function normalizePhone(phone: string) {
  return phone.trim().replace(/[\s().-]/g, '').replace(/^00/, '+');
}

export function validateContact(contact: Contact): { field: keyof Contact; message: string } | null {
  if (!contact.name.trim()) return { field: 'name', message: 'Укажите ваше имя.' };
  const phone = parsePhoneNumberFromString(normalizePhone(contact.phone));
  if (!phone?.isPossible() || phone.countryCallingCode !== getCallingCode(contact.country)) {
    return { field: 'phone', message: 'Проверьте номер телефона и выбранный код страны.' };
  }
  if (contact.channel === null) return { field: 'channel', message: 'Выберите удобный способ связи.' };
  return null;
}
