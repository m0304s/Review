// src/pages/LandingPage.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import LandingPage from './LandingPage';
import { useAuthStore } from '@/store/authStore';

// Mocking dependencies
vi.mock('@/store/authStore');
vi.mock('@/components/landing/HeroSection', () => ({
  default: () => <div>Hero Section</div>,
}));

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('LandingPage', () => {
  it('should render HeroSection', () => {
    (useAuthStore as unknown as vi.Mock).mockReturnValue({ isLoggedIn: false });
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('Hero Section')).toBeInTheDocument();
  });
});
