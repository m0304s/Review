'use client';

import InterviewSession from '@/pages/InterviewSession/components/InterviewSession';
import Header from '@/shared/layout/Header';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';
  const interviewUuid = searchParams.get('interviewUuid') || '';
  const sessionId = useMemo(() => (interviewUuid ? `OV_${interviewUuid}` : ''), [interviewUuid]);
  
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <Header />
    {/* ③ sessionId prop으로 전달 */}
    <InterviewSession interviewType={interviewType} sessionId={sessionId} />
    </div>
  );
}
