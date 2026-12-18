function normalizeEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase();
}

function validateRegister({ name, email, password }) {
  const trimmedName = String(name || '').trim();
  const normalizedEmail = normalizeEmail(email);

  if (!trimmedName) {
    return { error: 'Please enter your name.' };
  }
  if (trimmedName.length > 100) {
    return { error: 'Name must be 100 characters or fewer.' };
  }
  if (!normalizedEmail) {
    return { error: 'Please enter your email.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { error: 'Please enter a password.' };
  }
  if (String(password).length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  return {
    value: {
      name: trimmedName,
      email: normalizedEmail,
      password: String(password),
    },
  };
}

function validateLogin({ email, password }) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return { error: 'Please enter your email.' };
  }
  if (!password) {
    return { error: 'Please enter your password.' };
  }

  return {
    value: {
      email: normalizedEmail,
      password: String(password),
    },
  };
}

module.exports = { validateRegister, validateLogin, normalizeEmail };
