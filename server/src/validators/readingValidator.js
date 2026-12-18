const { SLOT_KEYS } = require('../utils/slots');
const { isValidDateString } = require('../utils/dates');

function parseGlucoseValue(value) {
  if (value === undefined || value === null || value === '') {
    return { error: 'Please enter a glucose value.' };
  }

  const raw = typeof value === 'string' ? value.trim() : value;
  if (raw === '') {
    return { error: 'Please enter a glucose value.' };
  }

  const numeric = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(numeric) || !Number.isInteger(numeric) || numeric < 40 || numeric > 600) {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  return { value: numeric };
}

function resolveSlot(input) {
  return input.slot || input.timeSlot || input.time_slot;
}

function validateReadingInput(input, { today }) {
  const valueResult = parseGlucoseValue(input.value);
  if (valueResult.error) {
    return { error: valueResult.error };
  }

  if (!input.date) {
    return { error: 'Please choose a date.' };
  }
  if (!isValidDateString(input.date)) {
    return { error: 'Please enter a valid date.' };
  }
  if (input.date > today) {
    return { error: 'Date cannot be in the future.' };
  }

  const slot = resolveSlot(input);
  if (!slot) {
    return { error: 'Please choose a time slot.' };
  }
  if (!SLOT_KEYS.includes(slot)) {
    return { error: 'Please choose a valid time slot.' };
  }

  return {
    value: {
      date: input.date,
      slot,
      value: valueResult.value,
    },
  };
}

module.exports = { parseGlucoseValue, validateReadingInput };
