import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import ReadingForm from './ReadingForm';

describe('ReadingForm', () => {
  test('shows validation when glucose value is missing', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a glucose value.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('rejects out-of-range values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/glucose value/i), '39');
    await user.click(screen.getByRole('button', { name: /save reading/i }));


    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Value must be between 40 and 600 mg/dl.'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits a valid reading', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<ReadingForm onSubmit={onSubmit} />);

    const valueInput = screen.getByLabelText(/glucose value/i);
    await user.clear(valueInput);
    await user.type(valueInput, '110');
    await user.click(screen.getByRole('button', { name: /save reading/i }));


    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        slot: 'morning_fasting',
        value: 110,
      })
    );
  });
});
