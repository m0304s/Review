'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import CompletionScreen from '@/pages/InterviewSession/components/CompletionScreen';

export default function InterviewCompletionPage() {
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';
  const resultId = searchParams.get('resultId');
  const attemptIdsParam = searchParams.get('attemptIds') || '';
  const attemptFromQuery = searchParams.get('attempt');

  const attemptIds = useMemo(() => {
    // PT의 경우 attempt 쿼리(숫자)가 있으면 그것을 attemptIds로 간주
    if (attemptFromQuery) return [attemptFromQuery];
    return attemptIdsParam
      ? attemptIdsParam.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  }, [attemptIdsParam, attemptFromQuery]);

  return (
    <CompletionScreen
      resultId={resultId || null}
      interviewType={interviewType}
      answerAttemptIds={attemptIds}
    />
  );
}


