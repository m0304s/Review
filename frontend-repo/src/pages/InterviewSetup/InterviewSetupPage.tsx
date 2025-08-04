// src/pages/interview/InterviewSetupPage.tsx
'use client';

import { useEffect } from 'react';
import Header from '@/shared/layout/Header';
import InterviewSetup from '@/pages/InterviewSetup/components/InterviewSetup';
import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';

export default function InterviewSetupPage() {
  const reset = useInterviewSetupStore((state) => state.reset);

  // 페이지가 언마운트될 때 스토어의 상태를 초기화합니다.
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">면접 연습</h1>
            <p className="text-lg text-gray-600">
              면접 유형을 선택하고 AI와 함께 실전 면접을 연습해보세요
            </p>
          </div>
          <InterviewSetup />
        </div>
      </main>
    </div>
  );
}
