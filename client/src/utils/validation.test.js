import { describe, expect, test } from 'vitest';
import { validateReadingForm, validateAuthRegister } from './validation';

describe('validation helpers', () => {
  test('validates reading form rules', () => {
    expect(validateReadingForm({ date: '2026-10-15', slot: 'after_lunch', value: '' })).toBe(
      'Please enter a glucose value.'
    );
    expect(validateReadingForm({ date: '2026-10-15', slot: 'after_lunch', value: '39' })).toBe(
      'Value must be between 40 and 600 mg/dl.'
    );
    expect(
      validateReadingForm({ date: '2099-01-01', slot: 'after_lunch', value: '110' }, '2026-10-15')
    ).toBe('Date cannot be in the future.');
    expect(
      validateReadingForm({ date: '2026-10-15', slot: 'after_lunch', value: '110' }, '2026-10-15')
    ).toBe('');
  });

  test('validates registration fields', () => {
    expect(validateAuthRegister({ name: '', email: 'a@b.com', password: 'secret1' })).toBe(
      'Please enter your name.'
    );
    expect(validateAuthRegister({ name: 'Asha', email: 'bad', password: 'secret1' })).toBe(
      'Please enter a valid email address.'
    );
  });
});
