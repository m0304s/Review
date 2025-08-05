'use client';

import InterviewSession from '@/pages/InterviewSession/components/InterviewSession';
import Header from '@/shared/layout/Header';
import { useMemo } from 'react';
import { createRoundSessionId } from '@/shared/utils/sessionId';
import { useSearchParams } from 'react-router-dom';

export default function InterviewSessionPage() {
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';

// ② 컴포넌트 마운트당 1회만 고유 세션 ID 생성
const sessionId = useMemo(() => createRoundSessionId(), []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
    {/* ③ sessionId prop으로 전달 */}
    <InterviewSession interviewType={interviewType} sessionId={sessionId} />
    </div>
  );
}
