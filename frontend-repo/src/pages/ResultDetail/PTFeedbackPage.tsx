'use client';

import { useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import ResultDetailSkeleton from '@/pages/ResultDetail/components/ResultDetailSkeleton';
import { getPTFeedbackAPI } from '@/shared/api/results';

export default function PTFeedbackPage() {
  const { id: interviewUuid } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const attemptNumber = useMemo(() => {
    const a = searchParams.get('attempt');
    const n = a ? parseInt(a, 10) : 1;
    return Number.isNaN(n) ? 1 : n;
  }, [searchParams]);

  const attemptUuid = searchParams.get('attemptUuid') || '';

  useEffect(() => {
    (async () => {
      try {
        if (!interviewUuid) return;
        // ptUuid 파생: answerAttemptId가 'uuid-...' 형태이면 앞부분(uuid)만 추출
        // 구분자는 '~' 기준으로 자름. 없으면 전체 사용
        const ptUuid = attemptUuid && attemptUuid.includes('~') ? attemptUuid.split('~')[0] : (attemptUuid || interviewUuid);
        try {
          // 다음 세트 진행 시 사용하기 위해 보관
          sessionStorage.setItem(`REVIEW_PT_LAST_PTUUUID_${interviewUuid}`, ptUuid);
        } catch {}
        const res = await getPTFeedbackAPI(ptUuid, attemptNumber);
        const resultId = (res as any)?.result?.interviewUuid || interviewUuid;
        // PT 결과 상세 페이지로 이동
        navigate(`/results/${resultId}`);
      } catch (e) {
        console.error('PT 피드백 조회 실패:', e);
      }
    })();
  }, [attemptNumber, interviewUuid, navigate]);

  return (
    <>
      <Header />
      <ResultDetailSkeleton />
      <Footer />
    </>
  );
}


