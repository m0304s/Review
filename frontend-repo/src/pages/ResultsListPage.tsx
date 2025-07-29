// src/pages/ResultsListPage.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import Header from '@/layout/Header';
import Footer from '@/layout/Footer';
import ResultsMainContent from '@/components/results/list/ResultsMainContent';
import { getResultsAPI } from '@/api/results';

export default function ResultsListPage() {
  const { data: results, isLoading, error } = useQuery({
    queryKey: ['resultsSummary'],
    queryFn: getResultsAPI,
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
