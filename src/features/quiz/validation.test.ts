import { describe, expect, it } from 'vitest';
import { normalizePhone, validateContact } from './validation';
import type { Contact } from './data';
const valid: Contact = { name: 'Тест', country: 'RU', phone: '+7 (999) 123-45-67', channel: 'phone' };

describe('contact validation', () => {
  it('normalizes international numbers', () => {
    expect(normalizePhone(' 007 (999) 123-45-67 ')).toBe('+79991234567');
    expect(validateContact(valid)).toBeNull();
    expect(validateContact({ ...valid, country: 'GE', phone: '+995 555 123 456' })).toBeNull();
  });
  it('rejects empty names, invalid phones and missing channels', () => {
    expect(validateContact({ ...valid, name: '  ' })?.field).toBe('name');
    for (const phone of ['89991234567', '+0123456789', '+7123', '+7999123456789012', 'hello']) {
      expect(validateContact({ ...valid, phone })?.field).toBe('phone');
    }
    expect(validateContact({ ...valid, country: 'GE' })?.field).toBe('phone');
    expect(validateContact({ ...valid, channel: null })?.field).toBe('channel');
  });
});
