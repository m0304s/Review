// src/components/layout/Header.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Header from './Header';
import { useAuthStore } from '@/store/authStore';

// Zustand 스토어를 mocking합니다.
vi.mock('@/store/authStore');

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Header Component', () => {
  it('should show "Login" and "Register" buttons when logged out', () => {
    // 로그인하지 않은 상태를 mock합니다.
    (useAuthStore as unknown as vi.Mock).mockReturnValue({
      isLoggedIn: false,
    });

    renderWithRouter(<Header />);

    expect(screen.getByRole('link', { name: /로그인/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /회원가입/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /마이페이지/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /로그아웃/i }),
    ).not.toBeInTheDocument();
  });

  it('should show "My Page" and "Logout" buttons when logged in', () => {
    // 로그인한 상태를 mock합니다.
    (useAuthStore as unknown as vi.Mock).mockReturnValue({
      isLoggedIn: true,
    });

    renderWithRouter(<Header />);

    expect(
      screen.getByRole('link', { name: /마이페이지/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /로그아웃/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /로그인/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /회원가입/i }),
    ).not.toBeInTheDocument();
  });
});
