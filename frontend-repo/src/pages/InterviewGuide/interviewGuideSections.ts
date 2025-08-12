import { Camera, ShieldCheck, Lightbulb } from 'lucide-react';
import React from 'react';

interface GuideSection {
  icon: React.ElementType;
  title: string;
  items: string[];
}

export const guideSections: GuideSection[] = [
  {
    icon: Camera,
    title: '장비 및 환경 점검',
    items: [
      '웹캠과 마이크가 정상적으로 작동하는지 확인해주세요.',
      '조용하고 밝은 장소에서 면접을 진행해주세요.',
      '안정적인 인터넷 연결을 유지해주세요.',
    ],
  },
  {
    icon: ShieldCheck,
    title: '면접 진행 유의사항',
    items: [
      '각 질문에 대한 답변 시간은 60초입니다.',
      '시간이 초과되면 답변이 자동 종료되고 다음 질문으로 넘어갑니다.',
      '답변을 마치면 "다음 질문으로" 버튼을 눌러주세요.',
      '면접을 중단하고 싶을 경우 "면접 종료" 버튼을 누를 수 있습니다.',
    ],
  },
  {
    icon: Lightbulb,
    title: '좋은 답변을 위한 팁',
    items: [
      '질문의 핵심을 파악하고, 두괄식으로 답변을 시작해보세요.',
      '자신의 경험과 역량을 구체적인 예시와 함께 설명해주세요.',
      '자신감 있고 명확한 목소리로 답변해주세요.',
    ],
  },
];
