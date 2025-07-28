// src/pages/interview/InterviewPage.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import InterviewPage from './InterviewPage';
import { useAuthStore } from '@/store/authStore';

// Mocking dependencies
vi.mock('@/store/authStore');
vi.mock('@/components/interview/InterviewMainContent', () => ({
  default: () => <div>Interview Main Content</div>,
}));

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('InterviewPage', () => {
  it('should render InterviewMainContent when logged in', () => {
    (useAuthStore as unknown as vi.Mock).mockReturnValue({ isLoggedIn: true });
    renderWithRouter(<InterviewPage />);
    expect(screen.getByText('Interview Main Content')).toBeInTheDocument();
  });
});
