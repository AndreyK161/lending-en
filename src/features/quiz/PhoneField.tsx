import { getCountries, getCountryCallingCode, type CountryCode } from 'libphonenumber-js';
import PhoneInput from 'react-phone-number-input/input';
import type { Contact } from './data';

const regionNames = new Intl.DisplayNames(['ru'], { type: 'region' });
const countries = getCountries().sort((a, b) =>
  (regionNames.of(a) ?? a).localeCompare(regionNames.of(b) ?? b, 'ru'),
);
const flag = (country: string) => String.fromCodePoint(...[...country].map(char => 127397 + char.charCodeAt(0)));

type Props = {
  contact: Contact;
  onChange: (patch: Partial<Contact>) => void;
  invalid: boolean;
};

export function PhoneField({ contact, onChange, invalid }: Props) {
  return <div className="field">
    <label htmlFor="national-phone">Номер телефона</label>
    <div className={`phone-field${invalid ? ' phone-field-invalid' : ''}`}>
      <div className="country-picker">
        <span className="country-current" aria-hidden="true">{flag(contact.country)} +{getCountryCallingCode(contact.country)} <span className="country-chevron">⌄</span></span>
        <select aria-label="Код страны" name="country" autoComplete="tel-country-code" value={contact.country}
          onChange={event => onChange({ country: event.target.value as CountryCode, phone: '' })}>
          {countries.map(country => <option key={country} value={country}>
            {flag(country)} {regionNames.of(country) ?? country} +{getCountryCallingCode(country)}
          </option>)}
        </select>
      </div>
      <PhoneInput id="national-phone" name="phone" country={contact.country} international withCountryCallingCode={false}
        value={contact.phone} onChange={value => onChange({ phone: value ?? '' })}
        type="tel" inputMode="tel" autoComplete="tel-national" placeholder={contact.country === 'RU' ? '999 123 45 67' : 'Номер без кода страны'}
        required aria-invalid={invalid} aria-describedby={invalid ? 'contact-status' : undefined} />
    </div>
  </div>;
}
