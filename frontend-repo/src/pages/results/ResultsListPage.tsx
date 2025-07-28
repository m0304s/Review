// src/pages/results/ResultsListPage.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ResultsMainContent from '@/components/results/ResultsMainContent';
import { getResultsAPI } from '@/api/results';
import type { Result } from '@/types/result';

export default function ResultsListPage() {
  // useQuery를 사용하여 면접 결과 목록 데이터를 가져옵니다.
  const { 
    data: results = [], 
    isLoading, 
    isError, 
    error 
  } = useQuery<Result[], Error>({
    queryKey: ['results'], // 결과 목록 데이터에 대한 고유 키
    queryFn: getResultsAPI, // API 호출 함수
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <ResultsMainContent 
          results={results} 
          isLoading={isLoading}
          error={isError ? error : null}
        />
      </main>
      <Footer />
    </div>
  );
}
