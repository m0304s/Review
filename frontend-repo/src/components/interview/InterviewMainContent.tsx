'use client';

import InterviewTypeSelector from '@/components/interview/InterviewTypeSelector';

export default function InterviewMainContent() {
  return (
    <main className="px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">면접 연습</h1>
          <p className="text-lg text-gray-600">
            면접 유형을 선택하고 AI와 함께 실전 면접을 연습해보세요
          </p>
        </div>

        <InterviewTypeSelector />
        <div>
          <p></p>
          <p></p>
          <p></p>
        </div>
      </div>
    </main>
  );
}
