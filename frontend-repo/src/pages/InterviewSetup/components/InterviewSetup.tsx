// src/components/interview/setup/InterviewSetup.tsx
'use client';

import { useInterviewSetupStore } from '@/pages/InterviewSetup/interviewSetupStore';
import Step1_Type from './Step1_Type';
import Step2_Details from './Step2_Details';
import Step3_Upload from './Step3_Upload';
import Step4_Confirm from './Step4_Confirm';
import Card from '@/shared/components/Card';

// 각 단계에 해당하는 컴포넌트 맵
const steps = [
  { number: 1, component: Step1_Type },
  { number: 2, component: Step2_Details },
  { number: 3, component: Step3_Upload },
  { number: 4, component: Step4_Confirm },
];

export default function InterviewSetup() {
  const currentStep = useInterviewSetupStore((state) => state.currentStep);
  const CurrentStepComponent = steps.find(s => s.number === currentStep)?.component;

  return (
    <Card>
      <div className="space-y-8">
        {CurrentStepComponent ? <CurrentStepComponent /> : <div>잘못된 단계입니다.</div>}
      </div>
    </Card>
  );
}
