'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Play } from 'lucide-react';

import { guideSections } from '@/pages/InterviewGuide/interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';
import apiClient from '@/shared/api/client';

// ---------- 공통 유틸 ----------
function unwrap<T = any>(res: any): T {
  return 'data' in res ? res.data : res;
}

const SESSION_STORE_PREFIX = 'REVIEW_SESSION_';

// 질문 생성(직무/인성) 타임아웃 확장 + 1회 재시도
async function generateQuestionsWithRetry(interviewUuid: string) {
  try {
    const r1 = await apiClient.post(
      '/api/interview/generateQuestions',
      { interviewUuid },
      { withCredentials: true, timeout: 60000, headers: { 'Content-Type': 'application/json' } }
    );
    return unwrap(r1);
  } catch (err: any) {
    if (err?.code === 'ECONNABORTED') {
      console.warn('[Question] 1차 타임아웃 → 재시도(90s)…');
      const r2 = await apiClient.post(
        '/api/interview/generateQuestions',
        { interviewUuid },
        { withCredentials: true, timeout: 90000, headers: { 'Content-Type': 'application/json' } }
      );
      return unwrap(r2);
    }
    throw err;
  }
}

// ---------- 세션에 저장할 타입 ----------
interface StoredSessionData {
  // 공통
  interviewUuid: string;
  interviewType: 'JOB' | 'TENACITY' | 'PT';
  recruitUuid?: string;
  resumeUuid?: string;
  portfolioUuid?: string;
  scriptFileUuid?: string;

  // 직무/인성
  interviewSetUuid?: string;
  questions?: any[]; // 서버 응답 원본 보존(세션 페이지에서 가공)

  // PT
  ptInitial: {
    questionUuid?: string;
    title?: string | null;
    situation?: string | null;
  };

  // 부가
  processingTimeMs?: number;
  createdAt: number;
}

// ---------- 뷰 ----------
const GuideItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start">
    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
    <span className="text-gray-700">{children}</span>
  </li>
);

export default function InterviewGuideContent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [lastInterviewUuid, setLastInterviewUuid] = useState<string | null>(null);
  
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastStorageKey, setLastStorageKey] = useState<string | null>(null);

  // --- URL 파라미터 수집 ---
  const typeParam = searchParams.get('type') || 'tech';        // 'tech' | 'behavioral' | 'presentation'
  const job = searchParams.get('jobName') || 'N/A';
  const company = searchParams.get('companyName') || 'N/A';
  const count = searchParams.get('count') || '5';

  const recruitUuid = searchParams.get('recruitUuid') || '';
  const resumeUuid = searchParams.get('resumeUuid') || '';
  const portfolioUuid = searchParams.get('portfolioUuid') || '';
  const scriptFileUuid = searchParams.get('scriptFileUuid') || '';

  // 프론트 → 백 타입 매핑
  const map: Record<string, 'JOB' | 'TENACITY' | 'PT'> = {
    tech: 'JOB',
    behavioral: 'TENACITY',
    presentation: 'PT',
    PT: 'PT',
  };
  const backendInterviewType = map[typeParam] || 'JOB';
  const isPT = backendInterviewType === 'PT';
  
  // 화면 표시용 매핑
  const displayMap: Record<string, string> = {
    tech: '직무',
    behavioral: '인성',
    presentation: 'PT',
    PT: 'PT',
  };
  const displayInterviewType = displayMap[typeParam] || typeParam;

  // 초기 유입 파라미터 콘솔 확인
  useEffect(() => {
    console.log('[Guide] Params:', {
      typeParam,
      backendInterviewType,
      job,
      company,
      count,
      recruitUuid,
      resumeUuid,
      portfolioUuid,
      scriptFileUuid,
    });
  }, [typeParam, backendInterviewType, job, company, count, recruitUuid, resumeUuid, portfolioUuid, scriptFileUuid]);

  const handleReadyChange = (ready: boolean) => {
    console.log('[DeviceTest] ready:', ready);
    setIsReady(ready);
  };

  // --- 면접 시작 전체 플로우 ---
  const handleStartInterview = async () => {
    console.log('>>> [Start] 클릭');
    if (!isReady || isLoading) {
      console.warn('>>> [Start] 장비 미준비 또는 로딩 중 → 중단');
      return;
    }
    setIsLoading(true);

    // payload 구성(있는 값만 포함)
    const payload: Record<string, any> = { interviewType: backendInterviewType };
    if (recruitUuid) payload.recruitUuid = recruitUuid;
    if (resumeUuid) payload.resumeUuid = resumeUuid;
    if (portfolioUuid) payload.portfolioUuid = portfolioUuid;
    if (scriptFileUuid) payload.scriptFileUuid = scriptFileUuid;

    console.log('>>> [Start] payload:', payload);

    try {
      // 1) 시작 호출
      console.log(resumeUuid)
      const startRaw = await apiClient.post('/api/interview/start', payload, { withCredentials: true });
      const start = unwrap(startRaw);
      console.log('>>> [Start] 응답:', start);

      const interviewUuid: string | undefined = start?.result?.interviewUuid;
      if (!interviewUuid) throw new Error('interviewUuid 없음');

      setLastInterviewUuid(interviewUuid);

      // 공통 저장 객체
      const baseSession: StoredSessionData = {
        interviewUuid,
        interviewType: backendInterviewType,
        recruitUuid: recruitUuid || undefined,
        resumeUuid: resumeUuid || undefined,
        portfolioUuid: portfolioUuid || undefined,
        scriptFileUuid: scriptFileUuid || undefined,
        ptInitial: {},
        createdAt: Date.now(),
      };

      if (isPT) {
        setCountdown(15);
        // 2-A) PT: start 응답에 초기 발표 질문 정보 동봉
        baseSession.ptInitial = {
          questionUuid: start?.result?.questionUuid ?? undefined,
          title: start?.result?.title ?? null,
          situation: start?.result?.situation ?? null,
        };

        console.log('>>> [PT] 저장 데이터:', baseSession);

        // sessionStorage 저장
        const storageKey = `${SESSION_STORE_PREFIX}${interviewUuid}`;
        sessionStorage.setItem(storageKey, JSON.stringify(baseSession));
        setLastStorageKey(storageKey);
        console.log('>>> [PT] 저장 완료: key =', storageKey);
      } else {
        // 2-B) 직무/인성: 질문 생성 호출
        setCountdown(15);
        console.log('>>> [Q] generateQuestions 요청:', { interviewUuid });
        const qRes = await generateQuestionsWithRetry(interviewUuid);
        console.log('>>> [Q] 응답:', qRes);

        const interviewSetUuid: string | undefined = qRes?.result?.interviewSetUuid;
        const questions: any[] = qRes?.result?.questions ?? [];
        const processingTimeMs: number | undefined = qRes?.result?.processingTimeMs;

        // 저장 객체 보강
        baseSession.interviewSetUuid = interviewSetUuid;
        baseSession.questions = Array.isArray(questions) ? questions : [questions];
        baseSession.processingTimeMs = processingTimeMs;

        // 첫 질문/후속 질문 콘솔 출력
        const first = baseSession.questions[0];
        const firstId = first?.id ?? first?.questionUuid;
        const f1 = first?.followUps?.[0]?.id ?? first?.followUps?.[0]?.questionUuid;
        const f2 = first?.followUps?.[1]?.id ?? first?.followUps?.[1]?.questionUuid;

        console.log('>>> [Q] interviewSetUuid:', interviewSetUuid);
        console.log('>>> [Q] 질문 수:', baseSession.questions.length);
        console.log('>>> [Q] 첫 질문 ID:', firstId);
        console.log('>>> [Q] 후속1:', f1, ' / 후속2:', f2);

        // sessionStorage 저장
        const storageKey = `${SESSION_STORE_PREFIX}${interviewUuid}`;
        sessionStorage.setItem(storageKey, JSON.stringify(baseSession));
        setLastStorageKey(storageKey);

        console.log('>>> [Q] 저장 완료: key =', storageKey);
      }
    } catch (e) {
      console.error('XXX [Error] 시작/질문 생성 실패:', e);
      alert('면접 세션 생성에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // 카운트다운 종료 → 세션 페이지로 이동
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      // 세션 페이지에서는 storageKey로 sessionStorage에서 로드하여 사용
      const qs =
        `/interview/session?type=${encodeURIComponent(typeParam)}&job=${encodeURIComponent(job)}&company=${encodeURIComponent(company)}&count=${encodeURIComponent(
          count
        )}` + (lastStorageKey ? `&storeKey=${encodeURIComponent(lastStorageKey)}` : '')  + (lastInterviewUuid ? `&interviewUuid=${encodeURIComponent(lastInterviewUuid)}` : '');
      console.log('>>> [Navigate] 이동:', qs);
      navigate(qs);
      return;
    }
    const id = setTimeout(() => setCountdown((v) => (v == null ? null : v - 1)), 1000);
    return () => clearTimeout(id);
  }, [countdown, navigate, typeParam, job, company, count, lastStorageKey, lastInterviewUuid]);

  return (
    <div className="relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20 transform scale-90">
      <div className="bg-white/60 backdrop-blur-xl rounded-xl p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Guide */}
        <div className="space-y-4 pl-8 pt-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">면접 안내</h2>
          {guideSections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-gray-700 mb-2 flex items-center">
                <section.icon className="mr-2 text-blue-500" />
                {section.title}
              </h3>
              <ul className="space-y-2 pl-7">
                {section.items.map((item, index) => (
                  <GuideItem key={index}>{item}</GuideItem>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Right Column: Device Check and Start */}
        <div className="flex flex-col justify-center">
          <DeviceTestSection onReadyChange={handleReadyChange} />
          <div className="w-full mt-8 flex justify-center items-center gap-4">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700">선택한 면접 정보</h3>
              <p className="text-gray-600 mt-1 text-xs">
                {company}, {job} / ({displayInterviewType} 면접, {count}개 질문)
              </p>
            </div>
            <div>
              <Button
                onClick={handleStartInterview}
                disabled={!isReady || isLoading}
                size="lg"
                aria-describedby={!isReady ? 'device-warning' : undefined}
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <Play className="mr-2 h-5 w-5" />
                )}
                {isLoading ? '처리 중...' : isReady ? '면접 시작하기' : '장비 확인 필요'}
              </Button>
            </div>
          </div>
          {!isReady && (
            <div id="device-warning" className="mt-4 w-full text-center text-sm text-red-500">
              <AlertTriangle className="w-4 h-4 mr-2 inline-block" />
              <span>카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.</span>
            </div>
          )}
        </div>
      </div>
      {/* Countdown Modal */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center text-white"
            aria-live="assertive"
          >
            <p className="text-3xl font-semibold mb-4">잠시 후 면접이 시작됩니다.</p>
            <motion.p
              key={countdown}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-9xl font-bold"
            >
              {countdown}
            </motion.p>
          </motion.div>
        </div>
      )}
    </div>
  );
}
