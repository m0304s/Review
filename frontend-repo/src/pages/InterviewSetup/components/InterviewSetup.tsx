// src/pages/InterviewSetup/components/InterviewSetup.tsx
'use client';

import { useInterviewSetupStore } from '../InterviewSetupStore';
import Step1_Type from './Step1_Type';
import Step2_Details from './Step2_Details';
import Step3_Upload from './Step3_Upload';
import Step4_Confirm from './Step4_Confirm';
import Stepper from './Stepper';
import { Info } from 'lucide-react';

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
  const displayedType = useInterviewSetupStore((state) => state.displayedType);
  const setCurrentStep = useInterviewSetupStore((state) => state.setCurrentStep);

  const CurrentStepComponent = stepComponents.find(s => s.number === currentStep)?.component;

  return (
    <div className="flex flex-row gap-8 items-start">
      {/* Main Card */}
      <div className="flex-1 relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20">
        <div className="bg-white/60 backdrop-blur-xl rounded-xl">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-4 p-6 md:p-8 border-r border-white/30">
              <Stepper 
                steps={stepDefs} 
                currentStep={currentStep} 
                onStepClick={setCurrentStep} 
              />
            </div>
            <div className="md:col-span-8 p-6 md:p-8">
              <div className="min-h-[400px] flex flex-col">
                {CurrentStepComponent ? <CurrentStepComponent /> : <div>잘못된 단계입니다.</div>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description Card (Step 1 only) */}
      {currentStep === 1 && (
        <div className="w-1/3 flex-shrink-0 relative rounded-2xl shadow-2xl border border-white/30 p-1 bg-gradient-to-br from-white/50 to-white/20">
          <div className="bg-white/60 backdrop-blur-xl rounded-xl p-8 min-h-[540px] flex flex-col">
            {displayedType ? (
              <>
                <div className="flex items-center mb-4">
                  <displayedType.icon className="w-6 h-6 mr-3 text-blue-600" />
                  <h3 className="text-lg font-bold text-gray-800">{displayedType.name} 상세 설명</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {displayedType.longDescription}
                </p>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                <Info className="w-10 h-10 mb-4" />
                <h3 className="font-semibold mb-2">면접 유형을 선택해주세요</h3>
                <p className="text-sm">왼쪽 목록에서 면접 유형을 클릭하면 여기에 상세한 설명이 표시됩니다.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
