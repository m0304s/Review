'use client';

import InterviewSession from './components/InterviewSession';
import Header from '@/shared/layout/Header';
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