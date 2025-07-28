// src/components/auth/RegisterSteps.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RegisterStep2 from './RegisterStep2';
import RegisterStep3 from './RegisterStep3';
import { useRegisterStore } from '@/store/registerStore';
import * as AuthAPI from '@/api/auth';

// Mocks
vi.mock('@/store/registerStore');
vi.mock('@/api/auth');

const queryClient = new QueryClient();
const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
};

describe('RegisterStep2 Component', () => {
  const mockUpdateFormData = vi.fn();
  const mockSetStep = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useRegisterStore as unknown as vi.Mock).mockReturnValue({
      formData: { nickname: '' },
      updateFormData: mockUpdateFormData,
      setStep: mockSetStep,
    });
  });

  it('should call updateFormData when typing in nickname', () => {
    renderWithProviders(<RegisterStep2 />);
    const nicknameInput = screen.getByLabelText(/닉네임/i);
    fireEvent.change(nicknameInput, { target: { value: 'TestUser' } });
    expect(mockUpdateFormData).toHaveBeenCalledWith({ nickname: 'TestUser' });
  });

  it('should call setStep(3) on next button click', () => {
    (useRegisterStore as unknown as vi.Mock).mockReturnValue({
      formData: { nickname: 'TestUser' }, // 닉네임이 있어야 버튼이 활성화됨
      updateFormData: mockUpdateFormData,
      setStep: mockSetStep,
    });
    renderWithProviders(<RegisterStep2 />);
    const nextButton = screen.getByRole('button', { name: /다음/i });
    fireEvent.click(nextButton);
    expect(mockSetStep).toHaveBeenCalledWith(3);
  });
});

describe('RegisterStep3 Component', () => {
  const mockSetStep = vi.fn();
  const mockReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useRegisterStore as unknown as vi.Mock).mockReturnValue({
      formData: {
        email: 'test@test.com',
        password: 'password123',
        nickname: 'TestUser',
      },
      setStep: mockSetStep,
      reset: mockReset,
    });
  });

  it('should call registerAPI when all agreements are checked and form is submitted', async () => {
    const registerSpy = vi
      .spyOn(AuthAPI, 'registerAPI')
      .mockResolvedValue({ success: true });
    renderWithProviders(<RegisterStep3 />);

    const termsCheckbox = screen.getByLabelText(/이용약관/i);
    const privacyCheckbox = screen.getByLabelText(/개인정보/i);
    const submitButton = screen.getByRole('button', { name: /가입 완료/i });

    fireEvent.click(termsCheckbox);
    fireEvent.click(privacyCheckbox);
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(registerSpy).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'password123',
        nickname: 'TestUser',
      });
    });
  });
});
