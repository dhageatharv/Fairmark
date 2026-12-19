import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { SignupPage } from './SignupPage';
import { AuthProvider } from '../context/AuthContext';

describe('Password Visibility Controls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toggles password visibility between password and text on LoginPage without submitting', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText(/^Password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.change(passwordInput, { target: { value: 'SecretPass123' } });
    expect(passwordInput).toHaveValue('SecretPass123');

    const toggleBtn = screen.getByRole('button', { name: /Show password/i });
    expect(toggleBtn).toHaveAttribute('type', 'button');

    // Click toggle to show password
    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(passwordInput).toHaveValue('SecretPass123'); // Value is preserved
    expect(screen.getByRole('button', { name: /Hide password/i })).toBeInTheDocument();

    // Click toggle to hide password again
    fireEvent.click(screen.getByRole('button', { name: /Hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(passwordInput).toHaveValue('SecretPass123');
  });

  it('toggles password visibility on SignupPage without submitting', () => {
    render(
      <MemoryRouter initialEntries={['/signup']}>
        <AuthProvider>
          <SignupPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText(/^Password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.change(passwordInput, { target: { value: 'NewStudentPass!' } });

    const toggleBtn = screen.getByRole('button', { name: /Show password/i });
    expect(toggleBtn).toHaveAttribute('type', 'button');

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(passwordInput).toHaveValue('NewStudentPass!');

    fireEvent.click(screen.getByRole('button', { name: /Hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });
});
