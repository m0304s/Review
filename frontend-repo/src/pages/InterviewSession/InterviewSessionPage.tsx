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
  // 피드백 페이지에서 재시도로 넘어온 attemptIds와 count 유지
  const attemptIdsParam = searchParams.get('attemptIds');
  const initialAttemptIds = attemptIdsParam ? attemptIdsParam.split(',') : [];
  
  return (
    <div className="min-h-screen w-full animated-gradient-bg">
      <Header />
      {/* ③ sessionId prop으로 전달 */}
      <InterviewSession interviewType={interviewType} sessionId={sessionId} initialAttemptIds={initialAttemptIds} />
    </div>
  );
}
