'use client';

import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ResultSummary from '@/pages/ResultDetail/components/ResultSummary';
import QuestionAnalysis from '@/pages/ResultDetail/components/QuestionAnalysis';
import ResultActions from '@/pages/ResultDetail/components/ResultActions';
import ResultDetailSkeleton from '@/pages/ResultDetail/components/ResultDetailSkeleton';
import { getResultDetailAPI } from '@/shared/api/results';


export default function ResultDetailPage() {
  const { id: interviewUuid } = useParams<{ id:string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams(); // useSearchParams 추가
  const interviewType = searchParams.get('type') || ''; // interviewType 추출

  const { 
    data: currentResult, 
    isLoading, 
    isError,
    error 
  } = useQuery({
    queryKey: ['resultDetail', interviewUuid, interviewType], // queryKey에 interviewType 추가
    queryFn: () => getResultDetailAPI(interviewUuid!, interviewType), // interviewType 전달
    enabled: !!interviewUuid && !!interviewType, // interviewType이 있을 때만 쿼리 실행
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
      <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
        <p className="text-xl text-gray-500 mb-4">해당 면접 결과를 찾을 수 없습니다.</p>
        <div className="flex space-x-3">
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => navigate('/results')}
          >
            결과 목록으로 이동
          </button>
          <button
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
            onClick={() => navigate('/')}
          >
            메인으로 이동
          </button>
        </div>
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
