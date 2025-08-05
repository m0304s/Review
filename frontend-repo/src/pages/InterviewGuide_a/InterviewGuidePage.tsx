'use client';

import InterviewGuideContent from '@/pages/InterviewGuide/components/InterviewGuideContent';
import Header from '@/shared/layout/Header';

export default function InterviewGuidePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <InterviewGuideContent />
    </div>
  );
}