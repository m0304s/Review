'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import { getPTFeedbackAPI } from '@/shared/api/results';

type PTExpressionPoint = { second: number; expression: string };
type PTSegment = { start: number; end: number; text: string; intent: string };

type PTPresentationFeedback = {
  attemptNumber: number;
  ptAnswerAttemptUuid: string;
  feedbackUuid: string;
  transcript: string;
  expression: PTExpressionPoint[];
  segment: PTSegment[];
};

type PTFeedbackResponse = {
  interviewUuid: string;
  ptTitle: string;
  ptSituation: string;
  presentationFeedbacks: PTPresentationFeedback[];
};

export default function PTFeedbackPage() {
  const { id: interviewUuid } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const attemptUuid = searchParams.get('attemptUuid') || '';
  const attemptNumber = useMemo(() => {
    // 1) attemptUuid가 'ptUuid~n' 형식이면 (n+1) 사용: 접미사 없는 경우 1회, '~1'은 2회
    if (attemptUuid && attemptUuid.includes('~')) {
      const n = parseInt(attemptUuid.split('~')[1], 10);
      if (!Number.isNaN(n)) return n + 1;
    }
    // 2) URL의 attempt 사용
    const a = searchParams.get('attempt');
    if (a) {
      const parsed = parseInt(a, 10);
      if (!Number.isNaN(parsed)) return parsed;
    }
    // 3) 세션 저장값 사용
    if (attemptUuid) {
      const key = `REVIEW_PT_ATTEMPT_${attemptUuid.includes('~') ? attemptUuid.split('~')[0] : attemptUuid}`;
      const cur = parseInt(sessionStorage.getItem(key) || '1', 10);
      return Number.isNaN(cur) ? 1 : cur;
    }
    return 1;
  }, [searchParams, attemptUuid]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [data, setData] = useState<PTFeedbackResponse | null>(null);
  const fetchedKeyRef = useRef<string | null>(null);

  // 세트 수/현재 세트 파악 → 마지막 세트 여부 판단
  const totalSets = useMemo(() => {
    const c = searchParams.get('count');
    if (c) {
      const n = parseInt(c, 10);
      if (!Number.isNaN(n) && n > 0) return n;
    }
    try {
      const targetId = interviewUuid || data?.interviewUuid || '';
      const raw = targetId ? sessionStorage.getItem(`REVIEW_SESSION_${targetId}`) : null;
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved?.totalInterviewSets === 'number' && saved.totalInterviewSets > 0) return saved.totalInterviewSets;
      }
    } catch {}
    return 1;
  }, [searchParams, interviewUuid, data?.interviewUuid]);

  const currentSet = useMemo(() => {
    const setParam = searchParams.get('set') || searchParams.get('setIndex');
    if (setParam) {
      const n = parseInt(setParam, 10);
      if (!Number.isNaN(n) && n > 0) return n;
    }
    try {
      const targetId = interviewUuid || data?.interviewUuid || '';
      const v = targetId ? sessionStorage.getItem(`REVIEW_PT_SET_INDEX_${targetId}`) : null;
      const n = v ? parseInt(v, 10) : 1;
      return Number.isNaN(n) ? 1 : n;
    } catch {
      return 1;
    }
  }, [searchParams, interviewUuid, data?.interviewUuid]);

  const isLastSet = totalSets > 0 && currentSet >= totalSets;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!interviewUuid) return;
        const fetchKey = `${interviewUuid}::${attemptUuid}::${attemptNumber}`;
        if (fetchedKeyRef.current === fetchKey) return; // StrictMode 중복 호출 방지
        fetchedKeyRef.current = fetchKey;
        setLoading(true);
        setError('');
        // ptUuid 파생: '~' 기준으로 앞부분(uuid) 사용. 없으면 전체 사용
        const ptUuid = attemptUuid && attemptUuid.includes('~') ? attemptUuid.split('~')[0] : (attemptUuid || interviewUuid);
        try {
          sessionStorage.setItem(`REVIEW_PT_LAST_PTUUUID_${interviewUuid}`, ptUuid);
        } catch {}
        const res = await getPTFeedbackAPI(ptUuid, attemptNumber);
        const raw = (res as any)?.result;
        let payload: PTFeedbackResponse | null = null;
        if (raw) {
          if (Array.isArray(raw?.presentationFeedbacks)) {
            payload = raw as PTFeedbackResponse;
          } else if (Array.isArray(raw?.ptInterviews) && raw.ptInterviews.length > 0) {
            const chosen = raw.ptInterviews[raw.ptInterviews.length - 1];
            const mapped = Array.isArray(chosen?.retry)
              ? chosen.retry.map((r: any, idx: number) => ({
                  attemptNumber: idx + 1,
                  ptAnswerAttemptUuid: '',
                  feedbackUuid: r.feedbackUuid || '',
                  transcript: r.transcript || '',
                  expression: Array.isArray(r.expressions)
                    ? r.expressions.map((e: any) => ({ second: e.second, expression: e.expression }))
                    : [],
                  segment: Array.isArray(r.segments)
                    ? r.segments.map((s: any) => ({ start: s.start, end: s.end, text: s.text, intent: s.intent }))
                    : [],
                }))
              : [];
            payload = {
              interviewUuid: raw.interviewUuid,
              ptTitle: chosen.title || '',
              ptSituation: chosen.situation || '',
              presentationFeedbacks: mapped,
            };
          }
        }
        if (mounted) setData(payload);
      } catch (e: any) {
        console.error('PT 피드백 조회 실패:', e);
        if (mounted) setError(e?.message || '피드백 조회 중 오류가 발생했습니다.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [attemptNumber, interviewUuid, attemptUuid]);

  const handleGoBack = () => {
    const targetId = data?.interviewUuid || interviewUuid;
    if (targetId) navigate(`/results/${targetId}`);
    else navigate('/results');
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold">PT 피드백</h1>
          <div className="flex items-center space-x-2">
            {isLastSet && (
              <button
                onClick={() => {
                  const targetId = data?.interviewUuid || interviewUuid;
                  if (targetId) navigate(`/results/${targetId}`);
                }}
                className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              >
                질문 결과 확인
              </button>
            )}
            <button onClick={handleGoBack} className="rounded bg-gray-100 px-3 py-1 text-sm">목록으로</button>
          </div>
        </div>
        {loading && (
          <div className="text-gray-600">불러오는 중...</div>
        )}
        {!loading && error && (
          <div className="text-red-500">{error}</div>
        )}
        {!loading && !error && data && (
          <section className="space-y-6">
            <div className="space-y-2">
              <div className="text-sm text-gray-500">면접 ID: {data.interviewUuid}</div>
              <h2 className="text-lg font-bold">{data.ptTitle}</h2>
              <p className="whitespace-pre-wrap text-gray-800">{data.ptSituation}</p>
            </div>

            {Array.isArray(data.presentationFeedbacks) && data.presentationFeedbacks.length > 0 && (
              <div className="space-y-4">
                {data.presentationFeedbacks.map((pf, idx) => (
                  <div key={pf.feedbackUuid || idx} className="rounded border p-4">
                    <div className="mb-2 text-sm text-gray-600">
                      시도 횟수: {pf.attemptNumber} / answerAttemptUuid: {pf.ptAnswerAttemptUuid}
                    </div>
                    <div className="mb-2">
                      <div className="text-sm font-medium">전사</div>
                      <div className="whitespace-pre-wrap text-gray-800">{pf.transcript || '-'}</div>
                    </div>

                    <div className="mb-2">
                      <div className="text-sm font-medium">세그먼트</div>
                      <ul className="list-disc space-y-1 pl-5">
                        {Array.isArray(pf.segment) && pf.segment.length > 0 ? (
                          pf.segment.map((s, i) => (
                            <li key={`${s.start}-${s.end}-${i}`} className="text-sm text-gray-800">
                              [{s.start.toFixed(2)}s ~ {s.end.toFixed(2)}s] {s.text} ({s.intent})
                            </li>
                          ))
                        ) : (
                          <li className="text-sm text-gray-500">세그먼트 없음</li>
                        )}
                      </ul>
                    </div>

                    <div>
                      <div className="text-sm font-medium">감정 타임라인</div>
                      <ul className="grid grid-cols-2 gap-2 pl-5">
                        {Array.isArray(pf.expression) && pf.expression.length > 0 ? (
                          pf.expression.map((ex, i) => (
                            <li key={`${ex.second}-${i}`} className="text-sm text-gray-800">
                              {ex.second}s: {ex.expression}
                            </li>
                          ))
                        ) : (
                          <li className="text-sm text-gray-500">감정 데이터 없음</li>
                        )}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}


