'use client';

import { User, Briefcase, Presentation } from 'lucide-react';
import { useInterviewSetupStore } from '@/pages/InterviewSetup/InterviewSetupStore';
import Button from '@/shared/components/Button';

const interviewTypes = [
  { id: 'behavioral', name: '인성 면접', description: '가치관, 성격, 경험 등을 평가합니다.', icon: User, longDescription: '인성 면접은 지원자의 가치관, 성격, 직업 윤리 및 과거 경험을 통해 조직 문화에 적합한 인재인지, 그리고 동료들과 원만하게 협업할 수 있는지를 종합적으로 평가하는 면접입니다.' },
  { id: 'tech', name: '직무 면접', description: '기술 역량과 문제 해결 능력을 평가합니다.', icon: Briefcase, longDescription: '직무 면접은 지원자가 해당 직무를 수행하는 데 필요한 기술적 지식, 실무 능력, 그리고 문제 해결 능력을 갖추었는지 심층적으로 검증하는 과정입니다. 기술 질문, 코딩 테스트, 이전 프로젝트 경험에 대한 질문이 포함될 수 있습니다.' },
  { id: 'presentation', name: 'PT 면접', description: '발표 능력과 논리적 사고를 평가합니다.', icon: Presentation, longDescription: 'PT 면접은 주어진 주제에 대해 분석하고, 자신의 아이디어를 논리적으로 구성하여 발표하는 능력을 평가하는 면접입니다. 문제 해결 능력, 발표력, 설득력 등을 종합적으로 확인합니다.' },
];

export default function Step1_Type() {
  const interviewType = useInterviewSetupStore((state) => state.interviewType);
  const setInterviewType = useInterviewSetupStore((state) => state.setInterviewType);
  const setDisplayedType = useInterviewSetupStore((state) => state.setDisplayedType);
  const goToNextStep = useInterviewSetupStore((state) => state.goToNextStep);
  
  const isTypeSelected = !!interviewType;

  const handleTypeSelect = (type: typeof interviewTypes[0]) => {
    setInterviewType(type.id);
    setDisplayedType(type);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">면접 유형</h2>
        <p className="text-gray-600 mb-6">어떤 종류의 면접을 준비하고 싶으신가요?</p>
        <div className="grid grid-cols-1 gap-4">
          {interviewTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => handleTypeSelect(type)}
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
