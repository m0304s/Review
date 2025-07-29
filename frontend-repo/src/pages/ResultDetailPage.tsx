'use client';

import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/layout/Header';
import Footer from '@/layout/Footer';
import ResultSummary from '@/components/results/detail/ResultSummary';
import QuestionAnalysis from '@/components/results/detail/QuestionAnalysis';
import ResultActions from '@/components/results/detail/ResultActions';
import ResultDetailSkeleton from '@/components/results/detail/ResultDetailSkeleton';
import { getResultDetailAPI } from '@/api/results';

export default function ResultDetailPage() {
  const { id: interviewUuid } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') as 'PT' | '직무' | '인성' | null;

  const { 
    data: currentResult, 
    isLoading, 
    isError,
    error 
  } = useQuery({
    queryKey: ['resultDetail', interviewUuid, interviewType],
    queryFn: () => getResultDetailAPI(interviewUuid!, interviewType!),
    enabled: !!interviewUuid && !!interviewType, // uuid와 type이 모두 있을 때만 쿼리 실행
  });

  if (isLoading) {
    return (
      <>
        <Header />
        <ResultDetailSkeleton />
        <Footer />
      </>
    );
  }

  if (isError) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-50">
        <p className="text-xl text-red-600">오류가 발생했습니다: {error.message}</p>
      </div>
    );
  }

  if (!currentResult) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl text-gray-500">해당 면접 결과를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">면접 결과 상세 분석</h1>
        <p className="text-gray-600 mb-8">AI가 분석한 상세 결과표입니다.</p>
        
        <ResultSummary result={currentResult} />

        <div className="space-y-4 mt-8">
          <h2 className="text-2xl font-bold text-gray-800">질문별 상세 분석</h2>
          {currentResult.questions.map((q, index) => (
            <QuestionAnalysis
              key={`${currentResult.interviewUuid}-${q.questionNumber}`}
              questionData={q}
              mainIndex={index}
            />
          ))}
        </div>

        <ResultActions />
      </main>
      <Footer />
    </>
  );
}
