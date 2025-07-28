'use client';

import InterviewGuideContent from '@/components/interview/guide/InterviewGuideContent';
import Header from '@/components/layout/Header';

export default function InterviewGuidePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <InterviewGuideContent />
    </div>
  );
}
