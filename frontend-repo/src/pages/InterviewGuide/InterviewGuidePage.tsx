'use client';

import InterviewGuideContent from '@/pages/InterviewGuide/components/InterviewGuideContent';
import Header from '@/shared/layout/Header';

export default function InterviewGuidePage() {
  return (
    <div className="min-h-screen w-full animated-gradient-bg">
      <Header />
      <main className="px-4 py-8 md:py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">AI 면접 준비</h1>
            <p className="text-md text-gray-600 mt-2">
              최상의 결과를 위해, 시작 전 안내사항을 꼼꼼히 확인해주세요.
            </p>
          </div>
          <InterviewGuideContent />
        </div>
      </main>
    </div>
  );
}