'use client';

import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ResultSummary from '@/components/results/ResultSummary';
import QuestionAnalysis from '@/components/results/QuestionAnalysis';
import ResultActions from '@/components/results/ResultActions';
import { getResultDetailAPI } from '@/api/results';
import ResultDetailSkeleton from '@/components/results/ResultDetailSkeleton';

export default function ResultDetailPage() {
  const { id } = useParams<{ id: string }>();

  const {
    data: result,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useQuery<Result | undefined, Error>({
    queryKey: ['result', id],
    queryFn: () => getResultDetailAPI(id!),
    enabled: !!id,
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
        <p className="text-xl text-red-600">
          오류가 발생했습니다: {error.message}
        </p>
      </div>
    );
  }

  if (isSuccess && !result) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl text-gray-500">
          해당 면접 결과를 찾을 수 없습니다.
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl text-gray-600">결과를 준비 중입니다...</p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          면접 결과 상세 분석
        </h1>
        <p className="text-gray-600 mb-8">AI가 분석한 상세 결과표입니다.</p>

        <ResultSummary result={result} />

        <div className="space-y-4 mt-8">
          <h2 className="text-2xl font-bold text-gray-800">질문별 상세 분석</h2>
          {result.questions.map((q, index) => (
            <QuestionAnalysis
              key={q.questionId}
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
