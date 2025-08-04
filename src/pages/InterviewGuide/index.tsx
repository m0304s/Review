// src/pages/InterviewGuide/index.tsx
'use client';

import InterviewGuideContent from './components/InterviewGuideContent';
import Header from '@/shared/layout/Header';

export default function InterviewGuidePage() {
  return (
    <div className="min-h-screen w-full animated-gradient-bg">
      <Header />
      <main className="px-4 py-8 md:py-12">
        <InterviewGuideContent />
      </main>
    </div>
  );
}