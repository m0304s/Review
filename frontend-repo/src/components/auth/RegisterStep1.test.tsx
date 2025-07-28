// src/components/auth/RegisterStep1.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RegisterStep1 from './RegisterStep1';
import { useRegisterStore } from '@/store/registerStore';

// registerStore를 mocking합니다.
vi.mock('@/store/registerStore');

const queryClient = new QueryClient();
const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe('RegisterStep1 Component', () => {
  const mockUpdateFormData = vi.fn();
  const mockSetStep = vi.fn();

  beforeEach(() => {
    // 각 테스트 전에 mock 함수들의 호출 기록을 초기화합니다.
    vi.clearAllMocks();
    // mock store의 기본 반환값을 설정합니다.
    (useRegisterStore as unknown as vi.Mock).mockReturnValue({
      formData: { email: '', password: '' },
      updateFormData: mockUpdateFormData,
      setStep: mockSetStep,
    });
  });

  it('should call updateFormData when typing in fields', () => {
    renderWithProviders(<RegisterStep1 />);

    const emailInput = screen.getByLabelText(/이메일 주소/i);
    const passwordInput = screen.getByLabelText(/^비밀번호$/i); // "비밀번호 확인"과 구분하기 위해 정확히 일치하도록 수정
    const confirmPasswordInput = screen.getByLabelText(/비밀번호 확인/i);

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'password123' },
    });

    expect(mockUpdateFormData).toHaveBeenCalledWith({ email: 'test@test.com' });
    expect(mockUpdateFormData).toHaveBeenCalledWith({
      password: 'password123',
    });
  });

  it('should show an error if passwords do not match', () => {
    renderWithProviders(<RegisterStep1 />);

    const passwordInput = screen.getByLabelText(/^비밀번호$/i);
    const confirmPasswordInput = screen.getByLabelText(/비밀번호 확인/i);
    const nextButton = screen.getByRole('button', { name: /다음/i });

    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'wrongpassword' },
    });
    fireEvent.click(nextButton);

    expect(
      screen.getByText('비밀번호가 일치하지 않습니다.'),
    ).toBeInTheDocument();
    expect(mockSetStep).not.toHaveBeenCalled();
  });

  it('should call setStep(2) when passwords match and form is valid', () => {
    // formData가 업데이트 된 상태를 시뮬레이션합니다.
    (useRegisterStore as unknown as vi.Mock).mockReturnValue({
      formData: { email: 'test@test.com', password: 'password123' },
      updateFormData: mockUpdateFormData,
      setStep: mockSetStep,
    });

    renderWithProviders(<RegisterStep1 />);

    const confirmPasswordInput = screen.getByLabelText(/비밀번호 확인/i);
    const nextButton = screen.getByRole('button', { name: /다음/i });

    // store에서 이미 값을 가지고 있으므로, 확인 비밀번호만 올바르게 입력합니다.
    fireEvent.change(confirmPasswordInput, {
      target: { value: 'password123' },
    });
    fireEvent.click(nextButton);

    expect(
      screen.queryByText('비밀번호가 일치하지 않습니다.'),
    ).not.toBeInTheDocument();
    expect(mockSetStep).toHaveBeenCalledWith(2);
  });
});
