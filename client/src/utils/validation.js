import { SLOTS } from './slots';

export function todayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateReadingForm({ date, slot, value }, today = todayLocal()) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return 'Please enter a glucose value.';
  }

  const numeric = Number(String(value).trim());
  if (!Number.isFinite(numeric) || !Number.isInteger(numeric) || numeric < 40 || numeric > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  if (!date) {
    return 'Please choose a date.';
  }

  if (date > today) {
    return 'Date cannot be in the future.';
  }

  if (!slot) {
    return 'Please choose a time slot.';
  }

  if (!SLOTS.some((item) => item.value === slot)) {
    return 'Please choose a valid time slot.';
  }

  return '';
}

export function validateAuthRegister({ name, email, password }) {
  if (!String(name || '').trim()) return 'Please enter your name.';
  if (!String(email || '').trim()) return 'Please enter your email.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return 'Please enter a valid email address.';
  }
  if (!password) return 'Please enter a password.';
  if (String(password).length < 6) return 'Password must be at least 6 characters.';
  return '';
}

export function validateAuthLogin({ email, password }) {
  if (!String(email || '').trim()) return 'Please enter your email.';
  if (!password) return 'Please enter your password.';
  return '';
}
