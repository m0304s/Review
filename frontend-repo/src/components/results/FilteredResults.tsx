// src/components/results/FilteredResults.tsx
'use client';

import { useState, useMemo } from 'react';
import Card from '@/components/ui/Card';
import Filters from './Filters';
import ResultsList from './ResultsList';
import type { Result } from '@/types/result';

const ITEMS_PER_PAGE = 6;

interface FilteredResultsProps {
  results: Result[];
}

export default function FilteredResults({ results }: FilteredResultsProps) {
  const [filters, setFilters] = useState({ type: '전체', month: '전체' });
  const [currentPage, setCurrentPage] = useState(1);

  const handleFilterChange = (filterName: string, value: string) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
    setCurrentPage(1);
  };

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const typeMatch =
        filters.type === '전체' || result.interviewType === filters.type;
      const monthMatch = (() => {
        if (filters.month === '전체') return true;
        try {
          const resultDate = new Date(
            result.interviewDate.replace(/년|월|일/g, '-').slice(0, -1),
          );
          const today = new Date();
          const monthsAgo = parseInt(
            filters.month.replace('최근 ', '').replace('개월', ''),
          );
          const targetDate = new Date(
            new Date().setMonth(today.getMonth() - monthsAgo),
          );
          return resultDate >= targetDate;
        } catch (e) {
          return true;
        }
      })();
      return typeMatch && monthMatch;
    });
  }, [filters, results]);

  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
  const currentResults = filteredResults.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <>
      <Card className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          결과 필터링
        </h2>
        <Filters
          filters={filters}
          onFilterChange={handleFilterChange}
          results={results}
        />
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          결과 목록 ({filteredResults.length}개)
        </h2>
        <ResultsList
          results={currentResults}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </Card>
    </>
  );
}
