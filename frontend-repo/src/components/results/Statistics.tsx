// src/components/results/Statistics.tsx
import React from 'react';
import Card from '@/components/ui/Card';

interface StatData {
  total: number;
  completed: number;
  thisMonth: number;
}

interface StatisticsProps {
  stats: StatData;
}

const Statistics = ({ stats }: StatisticsProps) => {
  const statItems = [
    {
      name: '총 면접 수',
      stat: stats.total,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-6 h-6 text-white"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z"
          />
        </svg>
      ),
      bgColor: 'bg-blue-500',
    },
    {
      name: '완료한 면접',
      stat: stats.completed,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-6 h-6 text-white"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
          />
        </svg>
      ),
      bgColor: 'bg-green-500',
    },
    {
      name: '이번 달 면접',
      stat: stats.thisMonth,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-6 h-6 text-white"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0h18"
          />
        </svg>
      ),
      bgColor: 'bg-indigo-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
      {statItems.map((item) => (
        <Card key={item.name} padding="md" className="overflow-hidden">
          <div className="flex items-center">
            <div
              className={`flex-shrink-0 p-3 rounded-lg ${item.bgColor} shadow-lg`}
            >
              {item.icon}
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  {item.name}
                </dt>
                <dd className="text-3xl font-bold text-gray-900">
                  {item.stat}
                </dd>
              </dl>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default Statistics;
