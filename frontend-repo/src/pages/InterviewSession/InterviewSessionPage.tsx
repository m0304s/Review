'use client';

import InterviewSession from '@/pages/InterviewSession/components/InterviewSession';
import Header from '@/shared/layout/Header';
import { useSearchParams } from 'react-router-dom';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';
  const interviewUuid = searchParams.get('interviewUuid') || '';
  
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <Header />
      <InterviewSession interviewType={interviewType} interviewUuid={interviewUuid} />
    </div>
  );
}