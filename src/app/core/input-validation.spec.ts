import { FormControl } from '@angular/forms';
import {
  httpUrlValidator,
  isValidPhone,
  isValidPrice,
  isValidText,
  trimmedTextValidator,
} from './input-validation';

describe('Input validation', () => {
  it('rejects whitespace-only names and validates content after trimming', () => {
    expect(isValidText('    ', 1, 40)).toBe(false);
    expect(isValidText(' A ', 2, 80)).toBe(false);
    expect(isValidText('  Arepa  ', 1, 80)).toBe(true);
    expect(new FormControl('  ', trimmedTextValidator(1, 40)).invalid).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'data:image/svg+xml,test',
    'https://',
    'https://bad host/image.jpg',
    'https://user:password@example.test/image.jpg',
    'https://example.test\\image.jpg',
  ])('rejects unsafe or malformed image URL %s', (value) => {
    expect(new FormControl(value, httpUrlValidator).invalid).toBe(true);
  });

  it('keeps legitimate HTTP and HTTPS images and refuses non-finite prices', () => {
    expect(new FormControl('https://example.test/image.jpg?size=200', httpUrlValidator).valid).toBe(
      true,
    );
    expect(new FormControl('http://localhost/image.jpg', httpUrlValidator).valid).toBe(true);
    expect(isValidPrice(1200.5)).toBe(true);
    for (const value of [NaN, Infinity, -1, 0, null, '1200'])
      expect(isValidPrice(value)).toBe(false);
  });

  it('counts actual phone digits rather than separators', () => {
    expect(isValidPhone('-------')).toBe(false);
    expect(isValidPhone('123 456')).toBe(false);
    expect(isValidPhone('+57 (300) 555-0101')).toBe(true);
    expect(isValidPhone('1234567890123456')).toBe(false);
  });
});
