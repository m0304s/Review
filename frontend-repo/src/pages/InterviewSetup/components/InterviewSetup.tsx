// src/pages/InterviewSetup/components/InterviewSetup.tsx

import { useInterviewSetupStore } from '@/pages/InterviewSetup/store';
import Step1_Type from '@/pages/InterviewSetup/components/Step1_Type';
import Step2_Details from '@/pages/InterviewSetup/components/Step2_Details';
import Step3_Upload from '@/pages/InterviewSetup/components/Step3_Upload';
import Step4_Confirm from '@/pages/InterviewSetup/components/Step4_Confirm';
import Stepper from '@/pages/InterviewSetup/components/Stepper';

const stepComponents = [
  { number: 1, component: Step1_Type },
  { number: 2, component: Step2_Details },
  { number: 3, component: Step3_Upload },
  { number: 4, component: Step4_Confirm },
];

const stepDefs = [
  { number: 1, title: '면접 유형 선택' },
  { number: 2, title: '상세 정보 입력' },
  { number: 3, title: '서류 업로드 (선택)' },
  { number: 4, title: '최종 확인' },
];

export default function InterviewSetup() {
  const currentStep = useInterviewSetupStore((state) => state.currentStep);
  const setCurrentStep = useInterviewSetupStore((state) => state.setCurrentStep);

  const CurrentStepComponent = stepComponents.find(s => s.number === currentStep)?.component;

  return (
    <div className="relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20">
      <div className="bg-white/60 backdrop-blur-xl rounded-xl">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Stepper */}
          <div className="md:col-span-4 p-6 md:p-8 border-r border-white/30">
            <Stepper 
              steps={stepDefs} 
              currentStep={currentStep} 
              onStepClick={setCurrentStep} 
            />
          </div>

          {/* Right: Content */}
          <div className="md:col-span-8 p-6 md:p-8">
            <div className="min-h-[400px] flex flex-col">
              {CurrentStepComponent ? <CurrentStepComponent /> : <div>잘못된 단계입니다.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
