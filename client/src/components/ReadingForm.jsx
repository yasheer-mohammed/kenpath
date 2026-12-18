import { useEffect, useState } from 'react';
import { SLOTS } from '../utils/slots';
import { todayLocal, validateReadingForm } from '../utils/validation';

const emptyForm = {
  date: todayLocal(),
  slot: 'morning_fasting',
  value: '',
};

export default function ReadingForm({ initialValue, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialValue || emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const today = todayLocal();

  useEffect(() => {
    setForm(initialValue || { ...emptyForm, date: todayLocal() });
    setError('');
  }, [initialValue]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validateReadingForm(form, today);
    if (message) {
      setError(message);
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        date: form.date,
        slot: form.slot,
        value: Number(form.value),
      });
      if (!initialValue) {
        setForm({ ...emptyForm, date: form.date, slot: form.slot, value: '' });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card-panel space-y-4" onSubmit={handleSubmit} noValidate>
      <h2 className="font-display text-xl font-semibold text-brand-900">
        {initialValue ? 'Edit reading' : 'Add a reading'}
      </h2>

      {error ? (
        <p className="alert-error" role="alert">
          {error}
        </p>
      ) : null}

      <label className="field">
        Date
        <input type="date" name="date" value={form.date} max={today} onChange={updateField} />
      </label>

      <label className="field">
        Time slot
        <select name="slot" value={form.slot} onChange={updateField}>
          {SLOTS.map((slot) => (
            <option key={slot.value} value={slot.value}>
              {slot.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Glucose value (mg/dl)
        <input
          type="number"
          name="value"
          inputMode="numeric"
          min="40"
          max="600"
          step="1"
          value={form.value}
          onChange={updateField}
          placeholder="e.g. 110"
        />
      </label>

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel || 'Save reading'}
        </button>
        {onCancel ? (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
