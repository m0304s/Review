// src/components/results/ResultsMainContent.tsx
import { useMemo } from 'react';
import Statistics from './Statistics';
import FilteredResults from './FilteredResults';
import type { Result } from '@/types/result';

interface ResultsMainContentProps {
  results: Result[];
  isLoading: boolean;
  error: Error | null;
}

export default function ResultsMainContent({
  results,
  isLoading,
  error,
}: ResultsMainContentProps) {
  const statsData = useMemo(
    () => ({
      total: results?.length || 0,
      completed: results?.length || 0,
      thisMonth:
        results?.filter((r) => {
          try {
            const resultDate = new Date(
              r.interviewDate.replace(/년|월|일/g, '-').slice(0, -1),
            );
            const today = new Date();
            return (
              resultDate.getFullYear() === today.getFullYear() &&
              resultDate.getMonth() === today.getMonth()
            );
          } catch (e) {
            return false;
          }
        }).length || 0,
    }),
    [results],
  );

  if (isLoading) {
    return (
      <div className="text-center p-10">
        <p className="text-lg text-gray-600">
          결과 목록을 불러오는 중입니다...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-10 bg-red-50 rounded-lg">
        <p className="text-lg text-red-600">
          오류가 발생했습니다: {error.message}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">면접 결과</h1>
            <p className="mt-1 text-sm text-gray-600">
              총 {results.length}개의 면접 결과가 있습니다.
            </p>
          </div>
        </div>

        <div className="mb-8">
          <Statistics stats={statsData} />
        </div>

        <FilteredResults results={results} />
      </main>
    </div>
  );
}
