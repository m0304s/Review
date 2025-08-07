'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ChevronRight, BookText, Video, Clock, AlertTriangle } from 'lucide-react';
import { guideSections } from '@/pages/InterviewGuide/interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';
import apiClient from '@/shared/api/client';
import { type AxiosResponse, type AxiosError } from 'axios';

// --- 기존 로직 (타입 명시) ---
function unwrap<T>(res: AxiosResponse<T>): T {
  return res.data;
}

const SESSION_STORE_PREFIX = 'REVIEW_SESSION_';

// API 응답 타입을 위한 인터페이스 (이 파일 내에서만 사용)
interface QuestionResponse {
  result: {
    interviewSetUuid?: string;
    questions?: Record<string, unknown>[];
    processingTimeMs?: number;
  }
}

async function generateQuestionsWithRetry(interviewUuid: string) {
  try {
    const r1 = await apiClient.post<QuestionResponse>('/api/interview/generateQuestions', { interviewUuid }, { timeout: 60000 });
    return unwrap(r1);
  } catch (err) {
    const axiosError = err as AxiosError;
    if (axiosError.code === 'ECONNABORTED') {
      console.warn('[Question] 1차 타임아웃 → 재시도(90s)…');
      const r2 = await apiClient.post<QuestionResponse>('/api/interview/generateQuestions', { interviewUuid }, { timeout: 90000 });
      return unwrap(r2);
    }
    throw err;
  }
}
interface StoredSessionData {
  interviewUuid: string;
  interviewType: 'JOB' | 'TENACITY' | 'PT';
  recruitUuid?: string;
  resumeUuid?: string;
  portfolioUuid?: string;
  scriptFileUuid?: string;
  interviewSetUuid?: string;
  questions?: Record<string, unknown>[];
  ptInitial: { questionUuid?: string; title?: string | null; situation?: string | null; };
  processingTimeMs?: number;
  createdAt: number;
}
// ---

// --- 디자인 컴포넌트 ---
const GuideItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start py-1">
    <ChevronRight className="w-5 h-5 text-blue-500 mr-2 mt-1 flex-shrink-0" />
    <span className="text-gray-600">{children}</span>
  </li>
);

// --- 메인 컴포넌트 ---
export default function InterviewGuideContent() {
  // --- 기존 로직 ---
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [lastInterviewUuid, setLastInterviewUuid] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [lastStorageKey, setLastStorageKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'guide' | 'device'>('guide');

  const typeParam = searchParams.get('type') || 'tech';
  const job = searchParams.get('job') || 'N/A';
  const company = searchParams.get('company') || 'N/A';
  const count = searchParams.get('count') || '5';
  const recruitUuid = searchParams.get('recruitUuid') || '';
  const resumeUuid = searchParams.get('resumeUuid') || '';
  const portfolioUuid = searchParams.get('portfolioUuid') || '';
  const scriptFileUuid = searchParams.get('scriptFileUuid') || '';

  const map: Record<string, 'JOB' | 'TENACITY' | 'PT'> = {
    tech: 'JOB', behavioral: 'TENACITY', presentation: 'PT',
    직무: 'JOB', 인성: 'TENACITY', PT: 'PT',
  };
  const backendInterviewType = map[typeParam] || 'JOB';
  const isPT = backendInterviewType === 'PT';

  const interviewTypeDisplay = useMemo(() => {
    const displayMap: { [key: string]: string } = { 'JOB': '직무', 'TENACITY': '인성', 'PT': 'PT' };
    return displayMap[backendInterviewType] || '직무';
  }, [backendInterviewType]);

  const handleStartInterview = async () => {
    if (!isReady || isStarting) return;
    setIsStarting(true);

    interface StartPayload {
      interviewType: 'JOB' | 'TENACITY' | 'PT';
      recruitUuid?: string;
      resumeUuid?: string;
      portfolioUuid?: string;
      scriptFileUuid?: string;
    }
    const payload: StartPayload = { interviewType: backendInterviewType };
    if (recruitUuid) payload.recruitUuid = recruitUuid;
    if (resumeUuid) payload.resumeUuid = resumeUuid;
    if (portfolioUuid) payload.portfolioUuid = portfolioUuid;
    if (scriptFileUuid) payload.scriptFileUuid = scriptFileUuid;

    try {
      interface StartResponse {
        result: {
          interviewUuid?: string;
          questionUuid?: string;
          title?: string | null;
          situation?: string | null;
        }
      }
      const start = await apiClient.post<StartResponse>('/api/interview/start', payload, { withCredentials: true });
      
      const interviewUuid: string | undefined = start?.result?.interviewUuid;
      if (!interviewUuid) throw new Error('interviewUuid 없음');
      setLastInterviewUuid(interviewUuid);

      const baseSession: StoredSessionData = {
        interviewUuid, interviewType: backendInterviewType, recruitUuid, resumeUuid, portfolioUuid, scriptFileUuid,
        ptInitial: {}, createdAt: Date.now(),
      };

      if (isPT) {
        setCountdown(15);
        baseSession.ptInitial = {
          questionUuid: start?.result?.questionUuid ?? undefined,
          title: start?.result?.title ?? null,
          situation: start?.result?.situation ?? null,
        };
      } else {
        setCountdown(15);
        const qRes = await generateQuestionsWithRetry(interviewUuid);
        baseSession.interviewSetUuid = qRes?.result?.interviewSetUuid;
        const questions = qRes?.result?.questions ?? [];
        baseSession.questions = Array.isArray(questions) ? questions : [questions];
        baseSession.processingTimeMs = qRes?.result?.processingTimeMs;
      }
      
      const storageKey = `${SESSION_STORE_PREFIX}${interviewUuid}`;
      sessionStorage.setItem(storageKey, JSON.stringify(baseSession));
      setLastStorageKey(storageKey);
    } catch (e) {
      console.error('면접 세션 생성 실패:', e);
      alert('면접 세션 생성에 실패했습니다.');
      setIsStarting(false);
    }
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      const qs =
        `/interview/session?type=${encodeURIComponent(typeParam)}&job=${encodeURIComponent(job)}&company=${encodeURIComponent(company)}&count=${encodeURIComponent(count)}` +
        (lastStorageKey ? `&storeKey=${encodeURIComponent(lastStorageKey)}` : '') +
        (lastInterviewUuid ? `&interviewUuid=${encodeURIComponent(lastInterviewUuid)}` : '');
      navigate(qs);
      return;
    }
    const id = setTimeout(() => setCountdown((v) => (v == null ? null : v - 1)), 1000);
    return () => clearTimeout(id);
  }, [countdown, navigate, typeParam, job, company, count, lastStorageKey, lastInterviewUuid]);

  const tabVariants = {
    hidden: { opacity: 0, filter: 'blur(4px)', y: 10 },
    visible: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, filter: 'blur(4px)', y: -10, transition: { duration: 0.2 } },
  };

  // --- 렌더링 (JSX) ---
  return (
    <main className="px-4 py-12 animated-gradient-bg">
      <div className="max-w-4xl mx-auto space-y-10">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">면접 준비</h1>
          <p className="text-lg text-gray-600">최상의 결과를 위해, 시작 전 안내사항을 꼼꼼히 확인해주세요.</p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl shadow-lg border border-gray-200/80 flex flex-col"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex border-b border-gray-200">
            <button 
              onClick={() => setActiveTab('guide')}
              className={`flex-1 p-5 font-semibold text-center flex items-center justify-center transition-colors duration-300 ${activeTab === 'guide' ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <BookText className="w-5 h-5 mr-2" />
              1. 면접 안내사항
            </button>
            <button 
              onClick={() => setActiveTab('device')}
              className={`flex-1 p-5 font-semibold text-center flex items-center justify-center transition-colors duration-300 ${activeTab === 'device' ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <Video className="w-5 h-5 mr-2" />
              2. 장비 확인 및 면접 시작
            </button>
          </div>
          
          <div className="p-8 grid">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={tabVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="col-start-1 row-start-1"
              >
                {activeTab === 'guide' && (
                  <div className="flex flex-col justify-between min-h-[600px]">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {guideSections.map((section) => (
                        <div key={section.title} className="p-4 bg-gray-50/80 rounded-lg border">
                          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                            <section.icon className="mr-2 text-blue-600" />
                            {section.title}
                          </h3>
                          <ul className="space-y-2">
                            {section.items.map((item, index) => <GuideItem key={index}>{item}</GuideItem>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-200 text-center">
                      <Button onClick={() => setActiveTab('device')} size="lg" className="w-full md:w-auto shadow-lg">
                        장비 확인으로 이동 <ChevronRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}

                {activeTab === 'device' && (
                  <div className="flex flex-col justify-between min-h-[600px]">
                    <DeviceTestSection onReadyChange={setIsReady} />
                    <div className="mt-8 pt-8 border-t border-gray-200 text-center transition-opacity duration-500"
                         style={{ opacity: isReady ? 1 : 0.4, pointerEvents: isReady ? 'auto' : 'none' }}
                    >
                      <h3 className="text-xl font-bold text-gray-800 mb-4">
                        {isReady ? '모든 준비가 완료되었습니다!' : '장비 확인을 진행해주세요'}
                      </h3>
                      <div className="mb-6 p-5 bg-blue-50 border border-blue-200 rounded-xl inline-block shadow-sm">
                        <h4 className="text-lg font-semibold text-blue-800">선택한 면접 정보</h4>
                        <p className="text-blue-700 mt-2">
                          {company} / {job} ({interviewTypeDisplay} 면접, {count}개 질문)
                        </p>
                      </div>
                      <div className="flex items-center justify-center text-sm text-gray-600 font-semibold mb-4">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>예상 소요 시간: 약 15분</span>
                      </div>
                      {!isReady && (
                        <div className="mb-4 flex items-center justify-center text-sm text-red-600">
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          <p>카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.</p>
                        </div>
                      )}
                      <Button onClick={handleStartInterview} disabled={!isReady || isStarting} size="lg" className="w-full md:w-auto shadow-lg">
                        <Play className="mr-2" />
                        {isStarting ? "세션 생성 중..." : "면접 시작하기"}
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center text-white"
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
    </main>
  );
}
