import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi, beforeEach } from 'vitest';

vi.mock('./platform/storage', () => ({
  authStorage: {
    getToken: vi.fn(async () => null),
    setToken: vi.fn(async () => {}),
    clearToken: vi.fn(async () => {}),
  },
}));

vi.mock('./platform/native', () => ({
  initNativeApp: vi.fn(async () => () => {}),
}));

import App from './App';

describe('App routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('shows login page for guests on protected routes', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /log in/i })).toBeInTheDocument();
  });

  test('renders registration page', async () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /register/i })).toBeInTheDocument();
  });
});
