// src/pages/InterviewSetup/components/Step1_Type.tsx
'use client';

import { User, Briefcase, Presentation } from 'lucide-react';
import { useInterviewSetupStore } from '@/pages/InterviewSetup/InterviewSetupStore';
import Button from '@/shared/components/Button';

const interviewTypes = [
  { id: 'behavioral', name: '인성 면접', description: '가치관, 성격, 경험 등을 평가합니다.', icon: User },
  { id: 'tech', name: '직무 면접', description: '기술 역량과 문제 해결 능력을 평가합니다.', icon: Briefcase },
  { id: 'presentation', name: 'PT 면접', description: '발표 능력과 논리적 사고를 평가합니다.', icon: Presentation },
];

export default function Step1_Type() {
  const interviewType = useInterviewSetupStore((state) => state.interviewType);
  const setInterviewType = useInterviewSetupStore((state) => state.setInterviewType);
  const goToNextStep = useInterviewSetupStore((state) => state.goToNextStep);
  
  const isTypeSelected = !!interviewType;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">면접 유형</h2>
        <p className="text-gray-600 mb-6">어떤 종류의 면접을 준비하고 싶으신가요?</p>
        <div className="grid grid-cols-1 gap-4">
          {interviewTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setInterviewType(type.id)}
              className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                interviewType === type.id
                  ? 'border-blue-600 bg-blue-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-blue-400'
              }`}
            >
              <div className="flex items-center mb-1">
                <type.icon className={`w-5 h-5 mr-3 transition-colors ${interviewType === type.id ? 'text-blue-600' : 'text-gray-500'}`} />
                <h3 className="font-semibold text-gray-800">{type.name}</h3>
              </div>
              <p className="text-sm text-gray-600 pl-8">{type.description}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end mt-10">
        <Button onClick={goToNextStep} disabled={!isTypeSelected}>
          다음 단계로
        </Button>
      </div>
    </div>
  );
}
