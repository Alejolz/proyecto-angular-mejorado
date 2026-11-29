import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function isValidText(value: string, minimum: number, maximum: number): boolean {
  const length = value.trim().length;
  return length >= minimum && value.length <= maximum;
}

export function trimmedTextValidator(minimum: number, maximum: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'string' && isValidText(control.value, minimum, maximum)
      ? null
      : { trimmedText: true };
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed) || /[\s\\\u0000-\u001f\u007f]/.test(trimmed)) return false;
  try {
    const url = new URL(trimmed);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const httpUrlValidator: ValidatorFn = (control: AbstractControl) =>
  typeof control.value === 'string' && isValidHttpUrl(control.value) ? null : { httpUrl: true };

export function isValidPrice(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= Number.MAX_SAFE_INTEGER
  );
}

export const priceValidator: ValidatorFn = (control: AbstractControl) =>
  isValidPrice(control.value) ? null : { price: true };

export function isValidPhone(value: string): boolean {
  return /^\+?[\d ()-]+$/.test(value.trim()) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
}
