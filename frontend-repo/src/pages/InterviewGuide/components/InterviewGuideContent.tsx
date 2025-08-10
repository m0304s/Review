'use client';

import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Play } from 'lucide-react';

import { guideSections } from '@/pages/InterviewGuide/interviewGuideSections';
import DeviceTestSection from './DeviceTestSection';
import Button from '@/shared/components/Button';

interface InterviewGuideContentProps {
  company: string;
  job: string;
  displayInterviewType: string;
  count: number;
  isReady: boolean;
  countdown: number | null;
  handleReadyChange: (isReady: boolean) => void;
  handleStartInterview: () => void;
}

export default function InterviewGuideContent({
  company,
  job,
  displayInterviewType,
  count,
  isReady,
  countdown,
  handleReadyChange,
  handleStartInterview,
}: InterviewGuideContentProps) {
  return (
    <div className="relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20">
      <div className="bg-white/60 backdrop-blur-xl rounded-xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Guide */}
        <div className="space-y-4">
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
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">장비 확인 및 면접 시작</h2>
          <DeviceTestSection onReadyChange={handleReadyChange} />
          <div className="w-full mt-8 flex justify-center items-center gap-4">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700">선택한 면접 정보</h3>
              <p className="text-gray-600 mt-1 text-xs">
                {company}, {job} / ({displayInterviewType} 면접, {count}개 질문)
              </p>
            </div>
            <div>
              <Button onClick={handleStartInterview} disabled={!isReady} size="lg">
                <Play className="mr-2 h-5 w-5" />
                {isReady ? '면접 시작하기' : '장비 확인 필요'}
              </Button>
            </div>
          </div>
          {!isReady && (
            <div className="mt-4 w-full text-center text-sm text-red-500">
              <AlertTriangle className="w-4 h-4 mr-2 inline-block" />
              <span>카메라와 마이크 권한을 허용해야 면접을 시작할 수 있습니다.</span>
            </div>
          )}
        </div>
      </div>
      {/* Countdown Modal */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50">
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
    </div>
  );
}

const GuideItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start">
    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
    <span className="text-gray-700">{children}</span>
  </li>
);
