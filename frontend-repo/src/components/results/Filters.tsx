// src/components/results/Filters.tsx
import React from 'react';
import type { Result } from '@/data/mockResultsData';

interface FiltersProps {
  filters: {
    type: string;
    month: string;
  };
  onFilterChange: (filterName: string, value: string) => void;
  results: Result[]; // results prop은 현재 사용되지 않지만, 향후 필터 옵션 동적 생성 등을 위해 유지합니다.
}

const interviewTypes = ['전체', '기술 면접', '인성 면접']; // mockResultsData에 있는 타입으로 수정
const monthOptions = ['전체', '최근 1개월', '최근 3개월', '최근 6개월'];

const Filters = ({ filters, onFilterChange }: FiltersProps) => {
  const selectStyles =
    'w-full px-4 py-2.5 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-shadow duration-200 hover:shadow-md';

  return (
    <div className="my-8">
      {/* 면접 유형 필터 */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-gray-600 mr-3">
            면접 유형:
          </span>
          {interviewTypes.map((type) => (
            <button
              key={type}
              onClick={() => onFilterChange('type', type)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                filters.type === type
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* 드롭다운 필터 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="month" className="sr-only">
            월별
          </label>
          <select
            id="month"
            name="month"
            value={filters.month}
            onChange={(e) => onFilterChange('month', e.target.value)}
            className={selectStyles}
          >
            {monthOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default Filters;
