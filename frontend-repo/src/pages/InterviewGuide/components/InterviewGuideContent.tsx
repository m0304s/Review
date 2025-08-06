'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Play } from 'lucide-react';

import { guideSections } from '@/pages/InterviewGuide/interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';
import apiClient from '@/shared/api/client';
import { useAuthStore } from '@/shared/store/authStore';

const GuideItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start">
    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
    <span className="text-gray-700">{children}</span>
  </li>
);

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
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

export default function InterviewGuideContent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const { accessToken, initializeAuth } = useAuthStore();
  
  const interviewType = searchParams.get('type') || '직무';
  const job = searchParams.get('job') || 'N/A';
  const company = searchParams.get('company') || 'N/A';
  const count = searchParams.get('count') || '5';
  
  const handleStartInterview = async () => {
    if (!isReady) return;

    try {
      if (!accessToken) {
        await initializeAuth();
        const newAccessToken = useAuthStore.getState().accessToken;
        if (!newAccessToken) {
          alert('인증 정보가 없습니다. 다시 로그인해주세요.');
          navigate('/auth/login');
          return;
        }
      }
      // 1. 목 데이터 선언
      const startPayload = {
        "recruitUuid": "76b3e483-121b-4e99-b1b9-4857617de406",
        "resumeUuid": "71785a74-a36e-4e8c-9ed0-e8bb110a0c60",
        "portfolioUuid": "",
        "scriptFileUuid": "",
        "interviewType": "JOB" 
      };
      // 2. API 호출
      const res = await apiClient.post('/api/interview/start', startPayload);
      console.log('면접 시작 API 응답:', res);
  
      // 3. 응답값에서 interviewUuid 등 필요한 값 추출
      const interviewUuid = res.data.result.interviewUuid;
      console.log('면접 세션 UUID:', interviewUuid);
      // 이후 interviewUuid를 다음 단계로 넘기거나 화면 상태로 저장!
      // (예: setInterviewUuid(interviewUuid))
      
      // 4. 질문 생성 API 호출
      const questionRes = await apiClient.post('/api/interview/generateQuestions', {
        interviewUuid
      });
      // 질문 리스트 추출 (API 응답 구조에 따라 맞춤)
      const questions = questionRes.data.result.questions;
      const interviewSetUuid = questionRes.data.result.interviewSetUuid;

      const question_one = questionRes.data.result.questions.id;
      const question_two = questionRes.data.result.questions.followUps.id[0];
      const question_three = questionRes.data.result.questions.followUps.id[1];

      console.log("질문 생성 결과:", questions);
      console.log("면접 세트 UUID:", interviewSetUuid);
      console.log("첫 번째 질문 ID:", question_one);
      console.log("첫 번째 질문의 후속 질문 ID 1:", question_two);
      console.log("첫 번째 질문의 후속 질문 ID 2:", question_three);
      // 5. 다음 단계로 넘어가려면…(예시)
      setCountdown(10);

      // 또는 다음 API 호출 등
  
    } catch (e) {
      console.error('면접 세션 생성 실패:', e);
      alert('면접 세션 생성에 실패했습니다.');
    }
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      navigate(`/interview/session?type=${interviewType}&job=${job}&company=${company}&count=${count}`);
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, navigate, interviewType, job, company, count]);
  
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
                  {section.items.map((item, index) => <GuideItem key={index}>{item}</GuideItem>)}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* Step 2: Device Test */}
        <Section title="2. 장비 확인">
           <DeviceTestSection onReadyChange={setIsReady} />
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
                {isReady ? "면접 시작하기" : "장비 확인 필요"}
              </Button>
            </div>

            {!isReady && (
              <div className="mt-4 flex items-center justify-center text-sm text-red-600">
                <AlertTriangle className="w-4 h-4 mr-2" />
                <p>카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.</p>
              </div>
            )}
             <div className="text-center pt-4">
                <Button onClick={() => navigate(`/interview/session?type=${interviewType}&job=${job}&company=${company}&count=${count}`)} size="sm" variant="ghost">
                 (테스트) 장비 확인 없이 시작
                </Button>
            </div>
          </div>
        </Section>
      </div>

      {/* Countdown Modal */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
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