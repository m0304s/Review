// src/components/results/ResultsList.tsx
import React from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import type { Result } from '@/data/mockResultsData';

interface ResultsListProps {
  results: Result[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const typeColorMap: { [key: string]: string } = {
  '기술 면접': 'bg-blue-100 text-blue-800',
  '인성 면접': 'bg-indigo-100 text-indigo-800',
};

const ResultsList = ({
  results,
  currentPage,
  totalPages,
  onPageChange,
}: ResultsListProps) => {
  if (results.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
          />
        </svg>
        <h3 className="mt-4 text-xl font-semibold text-gray-900">
          결과를 찾을 수 없습니다.
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          선택하신 필터에 맞는 면접 결과가 없습니다. 다른 조건을 시도해 보세요.
        </p>
      </div>
    );
  }

  const renderPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(
        <button
          key={i}
          onClick={() => onPageChange(i)}
          className={`mx-1 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
            currentPage === i
              ? 'bg-blue-600 text-white shadow'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          {i}
        </button>,
      );
    }
    return pageNumbers;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {results.map((result) => (
          <Card
            key={result.id}
            padding="lg"
            className="transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
          >
            <div className="flex flex-col h-full">
              <div className="flex-grow">
                <div className="flex justify-between items-start">
                  <span
                    className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${typeColorMap[result.interviewType] || 'bg-gray-100 text-gray-800'}`}
                  >
                    {result.interviewType}
                  </span>
                  <p className="text-sm text-gray-400">
                    {result.interviewDate}
                  </p>
                </div>
                <h3 className="text-xl font-bold text-gray-800 truncate">
                  종합 점수: {result.overallScore}점
                </h3>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {result.summary}
                </p>
              </div>
              <div className="flex-shrink-0 flex flex-col sm:flex-row gap-3 mt-6">
                <Button
                  asLink
                  href={`/results/${result.id}`}
                  variant="primary"
                  className="w-full sm:w-auto"
                >
                  상세 분석 보기
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-10 pt-4 border-t border-gray-200">
          <Button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            variant="outline"
            className="disabled:opacity-50 disabled:cursor-not-allowed"
          >
            이전
          </Button>
          <div className="hidden sm:flex mx-4">{renderPageNumbers()}</div>
          <div className="sm:hidden mx-2 text-sm text-gray-600">
            {currentPage} / {totalPages}
          </div>
          <Button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            variant="outline"
            className="disabled:opacity-50 disabled:cursor-not-allowed"
          >
            다음
          </Button>
        </div>
      )}
    </div>
  );
};

export default ResultsList;
