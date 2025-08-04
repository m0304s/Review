// src/components/interview/setup/Step1_Type.tsx
'use client';

import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';

const interviewTypes = [
  { id: 'behavioral', name: '인성 면접' },
  { id: 'tech', name: '직무 면접' },
  { id: 'presentation', name: 'PT 면접' },
];

const Step = ({ title, number, children }: { title: string, number: number, children: React.ReactNode }) => (
  <div>
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      <span className="bg-blue-600 text-white rounded-full w-6 h-6 inline-flex items-center justify-center mr-2">{number}</span>
      {title}
    </h3>
    <div className="pl-8">{children}</div>
  </div>
);

export default function Step1_Type() {
  const interviewType = useInterviewSetupStore((state) => state.interviewType);
  const setInterviewType = useInterviewSetupStore((state) => state.setInterviewType);

  return (
    <Step title="면접 유형 선택" number={1}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {interviewTypes.map((type) => (
          <button 
            key={type.id} 
            onClick={() => setInterviewType(type.id)}
            className={`p-4 rounded-lg border-2 text-center transition-colors ${
              interviewType === type.id 
                ? 'border-blue-600 bg-blue-50' 
                : 'border-gray-300 hover:border-blue-500'
            }`}
          >
            {type.name}
          </button>
        ))}
      </div>
    </Step>
  );
}
