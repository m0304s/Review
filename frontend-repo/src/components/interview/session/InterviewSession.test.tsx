// src/components/interview/session/InterviewSession.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import InterviewSession from './InterviewSession';
import * as InterviewAPI from '@/api/interview';
import { mockTechInterview } from '@/data/interviewData';

// Mocks
vi.mock('@/api/interview');
vi.mock('./VideoRecorder', () => ({
  // 실제 컴포넌트의 prop 이름인 onStop을 사용하도록 목업을 수정합니다.
  default: ({ onStop }: { onStop: () => void }) => (
    <div>
      <span>Video Recorder Mock</span>
      <button onClick={onStop}>Stop Recording</button>
    </div>
  ),
}));

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
};

describe('InterviewSession Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(InterviewAPI, 'getInterviewQuestionsAPI').mockResolvedValue(
      mockTechInterview,
    );
  });

  it('should display the first question after fetching data', async () => {
    renderWithProviders(<InterviewSession interviewType="tech" />);
    // "Question: " 접두사를 제거하고 질문 내용만으로 텍스트를 찾습니다.
    expect(
      await screen.findByText(mockTechInterview.questions[0].question),
    ).toBeInTheDocument();
  });

  it('should show VideoRecorder after countdown', async () => {
    renderWithProviders(<InterviewSession interviewType="tech" />);
    // 질문이 표시될 때까지 기다립니다.
    await screen.findByText(mockTechInterview.questions[0].question);

    // 카운트다운(5초) 후 VideoRecorder가 나타날 때까지 기다립니다.
    await waitFor(
      () => {
        expect(screen.getByText('Video Recorder Mock')).toBeInTheDocument();
      },
      { timeout: 6000 },
    );
  });

  it('should show FeedbackDisplay when recording stops', async () => {
    renderWithProviders(<InterviewSession interviewType="tech" />);
    // 질문이 표시될 때까지 기다립니다.
    await screen.findByText(mockTechInterview.questions[0].question);

    // VideoRecorder가 나타날 때까지 기다립니다.
    const stopButton = await screen.findByRole(
      'button',
      { name: 'Stop Recording' },
      { timeout: 6000 },
    );

    stopButton.click();

    // 목업 데이터에 있는 실제 피드백이 표시되는지 확인합니다.
    const feedbackText = mockTechInterview.questions[0].feedback;
    expect(await screen.findByText(feedbackText)).toBeInTheDocument();
  });
});
