// src/pages/profile/ProfilePage.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProfilePage from './ProfilePage';
import * as ProfileAPI from '@/api/profile';
import { useAuthStore } from '@/store/authStore';

// Mocks
vi.mock('@/api/profile');
vi.mock('@/store/authStore');

const renderWithProviders = (ui: React.ReactElement) => {
  // 각 테스트마다 새로운 QueryClient를 생성하여 격리성을 보장합니다.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // 테스트 시 재시도를 비활성화합니다.
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
};

describe('ProfilePage', () => {
  beforeEach(() => {
    (useAuthStore as unknown as vi.Mock).mockReturnValue({
      user: { name: 'Test User', email: 'test@user.com' },
    });
  });

  it('should show loading state for documents initially', () => {
    vi.spyOn(ProfileAPI, 'getMyDocumentsAPI').mockReturnValue(
      new Promise(() => {}),
    );
    renderWithProviders(<ProfilePage />);
    expect(
      screen.getByText(/문서 목록을 불러오는 중입니다/i),
    ).toBeInTheDocument();
  });

  it('should show error message on documents API failure', async () => {
    const errorMessage = 'Failed to fetch documents';
    vi.spyOn(ProfileAPI, 'getMyDocumentsAPI').mockRejectedValue(
      new Error(errorMessage),
    );
    renderWithProviders(<ProfilePage />);
    // DocumentsList 컴포넌트가 API 에러 메시지를 그대로 표시하는지 확인합니다.
    expect(await screen.findByText(errorMessage)).toBeInTheDocument();
  });

  it('should render documents list on API success', async () => {
    const mockDocuments = [
      {
        id: 'doc1',
        fileName: 'MyResume.pdf',
        fileType: 'resume',
        uploadDate: '2024-01-01',
        fileUrl: '/resume.pdf',
      },
    ];
    vi.spyOn(ProfileAPI, 'getMyDocumentsAPI').mockResolvedValue(mockDocuments);
    renderWithProviders(<ProfilePage />);
    expect(await screen.findByText('MyResume.pdf')).toBeInTheDocument();
  });
});
