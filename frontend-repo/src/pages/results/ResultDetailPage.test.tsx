// src/pages/results/ResultDetailPage.test.tsx
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ResultDetailPage from './ResultDetailPage';
import * as ResultsAPI from '@/api/results';
import { mockResultsData } from '@/data/mockResultsData';

const renderWithProviders = (initialEntries: string[]) => {
  // 매번 새로운 QueryClient 인스턴스를 생성하여 테스트 격리성을 보장합니다.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/results/:id" element={<ResultDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('ResultDetailPage', () => {
  it('should call getResultDetailAPI with the correct id from URL', async () => {
    const getDetailSpy = vi
      .spyOn(ResultsAPI, 'getResultDetailAPI')
      .mockResolvedValue(mockResultsData[0]);
    renderWithProviders(['/results/1']);
    expect(
      await screen.findByText(mockResultsData[0].summary),
    ).toBeInTheDocument();
    expect(getDetailSpy).toHaveBeenCalledWith('1');
  });

  it('should render result summary on API success', async () => {
    vi.spyOn(ResultsAPI, 'getResultDetailAPI').mockResolvedValue(
      mockResultsData[0],
    );
    renderWithProviders(['/results/1']);
    expect(
      await screen.findByText(mockResultsData[0].summary),
    ).toBeInTheDocument();
  });

  it('should show "not found" message if result is undefined', async () => {
    // API가 undefined 대신 null을 반환하도록 하여 TanStack Query의 오류 발생을 방지합니다.
    vi.spyOn(ResultsAPI, 'getResultDetailAPI').mockResolvedValue(null);
    renderWithProviders(['/results/not-found-id']);
    expect(
      await screen.findByText(/해당 면접 결과를 찾을 수 없습니다/i),
    ).toBeInTheDocument();
  });
});
