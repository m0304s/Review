// src/components/interview/session/InterviewSession.test.tsx
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import InterviewSession from './InterviewSession';
import * as InterviewAPI from '@/api/interview';
import { mockTechInterview } from '@/data/interviewData';

// Mocks
vi.mock('@/api/interview');

Object.defineProperty(global.navigator, 'mediaDevices', {
  value: {
    getUserMedia: vi.fn().mockResolvedValue({
      getTracks: () => [{ stop: vi.fn() }],
    }),
  },
  writable: true,
});

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe('InterviewSession Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(InterviewAPI, 'getInterviewQuestionsAPI').mockResolvedValue(mockTechInterview);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('should display the first question after fetching data', async () => {
    renderWithProviders(<InterviewSession interviewType="tech" />);
    expect(await screen.findByText(mockTechInterview.questions[0].question)).toBeInTheDocument();
  });

  it('should show answer button after countdown', async () => {
    renderWithProviders(<InterviewSession interviewType="tech" />);
    
    // 1. 질문이 렌더링 될 때까지 기다립니다.
    await screen.findByText(mockTechInterview.questions[0].question);

    // 2. 카운트다운 숫자 '5'가 화면에 나타날 때까지 기다립니다.
    //    이것은 카메라가 준비되고 타이머가 시작되었음을 보장합니다.
    await screen.findByText('5');

    // 3. 타이머가 시작된 것을 확인했으니, 시간을 5초 진행시킵니다.
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    // 4. "답변 완료" 버튼이 나타나는지 확인합니다.
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /답변 완료/i })).toBeInTheDocument();
    });
  });

  it('should show FeedbackDisplay when answer is complete', async () => {
    renderWithProviders(<InterviewSession interviewType="tech" />);
    
    // 1. 질문 렌더링을 기다립니다.
    await screen.findByText(mockTechInterview.questions[0].question);

    // 2. 카운트다운 시작을 기다립니다.
    await screen.findByText('5');

    // 3. 시간을 5초 진행시킵니다.
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    // 4. "답변 완료" 버튼을 찾아 클릭합니다.
    const completeButton = await screen.findByRole('button', { name: /답변 완료/i });
    fireEvent.click(completeButton);

    // 5. 피드백 화면이 나타나는지 확인합니다.
    await waitFor(() => {
      expect(screen.getByText('AI 피드백')).toBeInTheDocument();
    });
  });
});
