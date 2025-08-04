// src/pages/ResultsListPage.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ResultsMainContent from '@/pages/ResultsList/components/ResultsMainContent';
import { getResultsAPI } from '@/shared/api/results';
import type { InterviewResultResponse, InterviewResultSummary } from '@/shared/types/result';

export default function ResultsListPage() {
  const { data: results, isLoading, error } = useQuery<InterviewResultResponse[], Error, InterviewResultSummary[]>({
    queryKey: ['results'], // queryKey를 'results'로 변경
    queryFn: getResultsAPI,
    // select 옵션을 사용하여 API 응답 데이터를 요약 형태로 변환
    select: (data) =>
      data.map((result) => ({
        interviewUuid: result.interviewUuid,
        interviewType: result.interviewType as '직무' | '인성' | 'PT', // 타입을 명확히 캐스팅
        enterpriseName: result.enterpriseName,
        position: result.position,
        createdAt: result.createdAt,
        averageScore: result.averageScore,
        // PT 면접의 경우 title을 추가
        ...(result.interviewType === 'PT' && 'title' in result && { title: result.title }),
      })),
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <ResultsMainContent 
          results={results}
          isLoading={isLoading}
          error={error}
        />
      </main>
      <Footer />
    </div>
  );
}
