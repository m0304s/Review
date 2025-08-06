'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Play } from 'lucide-react';

import { guideSections } from '@/pages/InterviewGuide/interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';
import apiClient from '@/shared/api/client';

const GuideItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start">
    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
    <span className="text-gray-700">{children}</span>
  </li>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <motion.div
    className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
    {children}
  </motion.div>
);

// AxiosResponse | body 모두 안전하게 다루기 위한 유틸
function unwrap<T = any>(res: any): T {
  return 'data' in res ? res.data : res;
}

export default function InterviewGuideContent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<{ interviewUuid?: string; interviewSetUuid?: string }>({});

  // --- URL 파라미터 수집 ---
  const interviewType = searchParams.get('type') || '직무';
  const job = searchParams.get('job') || 'N/A';
  const company = searchParams.get('company') || 'N/A';
  const count = searchParams.get('count') || '5';

  const recruitUuid = searchParams.get('recruitUuid') || '';
  const resumeUuid = searchParams.get('resumeUuid') || '';
  const portfolioUuid = searchParams.get('portfolioUuid') || '';
  const scriptFileUuid = searchParams.get('scriptFileUuid') || '';

  const interviewTypeMap: Record<string, string> = {
    tech: 'JOB',
    직무: 'JOB',
    presentation: 'PT',
    pt: 'PT',
    behavioral: 'TENACITY',
    인성: 'TENACITY',
  };
  const backendInterviewType = interviewTypeMap[interviewType] || 'JOB';

  // 초기 유입값 확인
  useEffect(() => {
    console.log('[Guide] Query params:', {
      type: interviewType,
      job,
      company,
      count,
      recruitUuid,
      resumeUuid,
      portfolioUuid,
      scriptFileUuid,
      backendInterviewType,
    });
  }, [interviewType, job, company, count, recruitUuid, resumeUuid, portfolioUuid, scriptFileUuid, backendInterviewType]);

  const handleReadyChange = (ready: boolean) => {
    console.log('[DeviceTest] ready:', ready);
    setIsReady(ready);
  };

  // --- 면접 시작 ---
  const handleStartInterview = async () => {
    console.log('>>> [Start] 면접 시작 버튼 클릭');
    if (!isReady) {
      console.warn('>>> [Start] 장비 미준비 상태로 요청 방지');
      return;
    }

    const payload: Record<string, any> = { interviewType: backendInterviewType };
    if (recruitUuid) payload.recruitUuid = recruitUuid;
    if (resumeUuid) payload.resumeUuid = resumeUuid;
    if (portfolioUuid) payload.portfolioUuid = portfolioUuid;
    if (scriptFileUuid) payload.scriptFileUuid = scriptFileUuid;

    console.log('>>> [Start] 요청 payload:', payload);

    try {
      // 1) 세션 생성
      const resRaw = await apiClient.post('/api/interview/start', payload, { withCredentials: true });
      const res = unwrap(resRaw);
      console.log('>>> [Start] API 응답 바디:', res);

      const interviewUuid: string | undefined = res?.result?.interviewUuid;
      console.log('>>> [Start] interviewUuid:', interviewUuid);

      if (!interviewUuid) {
        throw new Error('interviewUuid가 응답에 없습니다.');
      }

      // 2) 질문 생성
      const qResRaw = await apiClient.post(
        '/api/interview/generateQuestions',
        { interviewUuid },
        { withCredentials: true }
      );
      const qRes = unwrap(qResRaw);
      console.log('>>> [Question] API 응답 바디:', qRes);

      const questions = qRes?.result?.questions;
      const interviewSetUuid: string | undefined = qRes?.result?.interviewSetUuid;

      // 첫 질문/후속 질문 안전 추출
      const first = Array.isArray(questions) ? questions[0] : questions;
      const firstQuestionId = first?.id ?? first?.questionUuid;
      const follow1 = first?.followUps?.[0]?.id ?? first?.followUps?.[0]?.questionUuid;
      const follow2 = first?.followUps?.[1]?.id ?? first?.followUps?.[1]?.questionUuid;

      console.log('>>> [Question] questions:', questions);
      console.log('>>> [Question] interviewSetUuid:', interviewSetUuid);
      console.log('>>> [Question] 첫 질문 ID:', firstQuestionId);
      console.log('>>> [Question] 후속 질문 ID #1:', follow1);
      console.log('>>> [Question] 후속 질문 ID #2:', follow2);

      setSessionInfo({ interviewUuid, interviewSetUuid });
      setCountdown(5);
    } catch (e) {
      console.error('XXX [Error] 면접 세션 생성/질문 생성 실패:', e);
      alert('면접 세션 생성에 실패했습니다.');
    }
  };

  // 카운트다운 완료 시 이동
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      const { interviewUuid, interviewSetUuid } = sessionInfo;
      console.log('>>> [Navigate] /interview/session 이동', { interviewUuid, interviewSetUuid });

      const qs =
        `/interview/session?type=${encodeURIComponent(interviewType)}&job=${encodeURIComponent(job)}&company=${encodeURIComponent(company)}&count=${encodeURIComponent(
          count
        )}` +
        (recruitUuid ? `&recruitUuid=${encodeURIComponent(recruitUuid)}` : '') +
        (resumeUuid ? `&resumeUuid=${encodeURIComponent(resumeUuid)}` : '') +
        (portfolioUuid ? `&portfolioUuid=${encodeURIComponent(portfolioUuid)}` : '') +
        (scriptFileUuid ? `&scriptFileUuid=${encodeURIComponent(scriptFileUuid)}` : '') +
        (interviewUuid ? `&interviewUuid=${encodeURIComponent(interviewUuid)}` : '') +
        (interviewSetUuid ? `&interviewSetUuid=${encodeURIComponent(interviewSetUuid)}` : '');

      navigate(qs);
      return;
    }
    const timer = setTimeout(() => setCountdown((v) => (v === null ? null : v - 1)), 1000);
    return () => clearTimeout(timer);
  }, [
    countdown,
    navigate,
    interviewType,
    job,
    company,
    count,
    recruitUuid,
    resumeUuid,
    portfolioUuid,
    scriptFileUuid,
    sessionInfo,
  ]);

  return (
    <main className="px-4 py-10 bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">면접 준비</h1>
          <p className="text-lg text-gray-600">최상의 결과를 위해, 시작 전 안내사항을 꼼꼼히 확인해주세요.</p>
        </div>

        {/* Step 1: Guide */}
        <Section title="1. 면접 안내사항">
          <div className="space-y-4">
            {guideSections.map((section) => (
              <div key={section.title}>
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <section.icon className="mr-2 text-blue-600" />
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
        </Section>

        {/* Step 2: Device Test */}
        <Section title="2. 장비 확인">
          <DeviceTestSection onReadyChange={handleReadyChange} />
        </Section>

        {/* Step 3: Start Interview */}
        <Section title="3. 면접 시작">
          <div className="text-center">
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg inline-block">
              <h3 className="text-lg font-semibold text-blue-800">선택한 면접 정보</h3>
              <p className="text-blue-700 mt-2">
                {company} / {job} ({interviewType} 면접, {count}개 질문)
              </p>
            </div>

            <div className="mt-4">
              <Button onClick={handleStartInterview} disabled={!isReady} size="lg" className="w-full md:w-auto">
                <Play className="mr-2" />
                {isReady ? '면접 시작하기' : '장비 확인 필요'}
              </Button>
            </div>

            {!isReady && (
              <div className="mt-4 flex items-center justify-center text-sm text-red-600">
                <AlertTriangle className="w-4 h-4 mr-2" />
                <p>카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.</p>
              </div>
            )}

            <div className="text-center pt-4">
              <Button
                onClick={() =>
                  navigate(
                    `/interview/session?type=${interviewType}&job=${job}&company=${company}&count=${count}` +
                      (recruitUuid ? `&recruitUuid=${recruitUuid}` : '') +
                      (resumeUuid ? `&resumeUuid=${resumeUuid}` : '') +
                      (portfolioUuid ? `&portfolioUuid=${portfolioUuid}` : '') +
                      (scriptFileUuid ? `&scriptFileUuid=${scriptFileUuid}` : '')
                  )
                }
                size="sm"
                variant="ghost"
              >
                (테스트) 장비 확인 없이 시작
              </Button>
            </div>
          </div>
        </Section>
      </div>

      {/* Countdown Modal */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center text-white">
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
