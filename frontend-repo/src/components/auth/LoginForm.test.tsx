// src/components/auth/LoginForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginForm from './LoginForm';
import * as AuthAPI from '@/api/auth';
import { useAuthStore } from '@/store/authStore';

vi.mock('@/api/auth');
vi.mock('@/store/authStore');

const queryClient = new QueryClient();
const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
};

describe('LoginForm Component', () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuthStore as unknown as vi.Mock).mockReturnValue({
      login: mockLogin,
    });
  });

  it('should allow typing in email and password fields', () => {
    renderWithProviders(<LoginForm />);
    const emailInput = screen.getByLabelText(
      /이메일 주소/i,
    ) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(
      /비밀번호/i,
    ) as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: 'test@user.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    expect(emailInput.value).toBe('test@user.com');
    expect(passwordInput.value).toBe('password123');
  });

  it('should call loginAPI with email and password when form is submitted', async () => {
    const loginAPIMock = vi.mocked(AuthAPI.loginAPI).mockResolvedValue({
      user: { id: '1', name: 'Test User', email: 'test@user.com' },
      token: 'fake-token',
    });

    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByLabelText(/이메일 주소/i);
    const passwordInput = screen.getByLabelText(/비밀번호/i);
    const submitButton = screen.getByRole('button', { name: /로그인/i });

    fireEvent.change(emailInput, { target: { value: 'test@user.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(loginAPIMock).toHaveBeenCalledWith({
        email: 'test@user.com',
        password: 'password123',
      });
    });
  });
});
