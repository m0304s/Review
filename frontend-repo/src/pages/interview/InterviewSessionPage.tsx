'use client';

import InterviewSession from '@/components/interview/session/InterviewSession';
import Header from '@/components/layout/Header';
import { useSearchParams } from 'react-router-dom';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <InterviewSession interviewType={interviewType} />
    </div>
  );
}
