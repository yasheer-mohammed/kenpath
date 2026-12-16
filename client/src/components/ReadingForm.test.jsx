import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import ReadingForm from './ReadingForm';
import { todayLocal } from '../validation';

describe('ReadingForm', () => {
  test('asks for a glucose value when the field is empty', async () => {
    const user = userEvent.setup();
    render(<ReadingForm onSubmit={vi.fn()} submitLabel="Save reading" />);

    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
  });

  test('rejects a value outside 40 to 600', async () => {
    const user = userEvent.setup();
    render(<ReadingForm onSubmit={vi.fn()} submitLabel="Save reading" />);

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '20');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');
  });

  test('rejects a future date', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ReadingForm onSubmit={onSubmit} submitLabel="Save reading" />);

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2099-01-01' } });
    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '110');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits a valid reading', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue();
    render(<ReadingForm onSubmit={onSubmit} submitLabel="Save reading" />);

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '112');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(onSubmit).toHaveBeenCalledWith({
      date: todayLocal(),
      slot: 'morning_fasting',
      value: 112,
    });
  });
});
