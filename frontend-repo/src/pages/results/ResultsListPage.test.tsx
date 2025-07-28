// src/pages/results/ResultsListPage.test.tsx
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ResultsListPage from './ResultsListPage';
import * as ResultsAPI from '@/api/results';
import { mockResultsData } from '@/data/mockResultsData';
import { Result } from '@/types/result';

const renderWithProviders = (ui: React.ReactElement) => {
  // 매번 새로운 QueryClient 인스턴스를 생성하여 테스트 격리성을 보장합니다.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // 테스트에서는 재시도를 비활성화하는 것이 좋습니다.
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('ResultsListPage', () => {
  it('should show loading state initially', () => {
    vi.spyOn(ResultsAPI, 'getResultsAPI').mockReturnValue(
      new Promise(() => {}),
    );
    renderWithProviders(<ResultsListPage />);
    expect(
      screen.getByText(/결과 목록을 불러오는 중입니다/i),
    ).toBeInTheDocument();
  });

  it('should show error message on API failure', async () => {
    vi.spyOn(ResultsAPI, 'getResultsAPI').mockRejectedValue(
      new Error('Failed to fetch'),
    );
    renderWithProviders(<ResultsListPage />);
    // findBy는 요소가 나타날 때까지 자동으로 기다립니다.
    expect(await screen.findByText(/오류가 발생했습니다/i)).toBeInTheDocument();
  });

  it('should render results list on API success', async () => {
    vi.spyOn(ResultsAPI, 'getResultsAPI').mockResolvedValue(mockResultsData);
    renderWithProviders(<ResultsListPage />);

    // 첫 번째 목업 데이터의 요약 텍스트가 화면에 나타나는지 확인합니다.
    expect(
      await screen.findByText(mockResultsData[0].summary),
    ).toBeInTheDocument();
    // 두 번째 목업 데이터의 요약 텍스트도 화면에 있는지 확인합니다.
    expect(screen.getByText(mockResultsData[1].summary)).toBeInTheDocument();
  });
});
