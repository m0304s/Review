// src/data/interviewGuideSections.ts
import { List, Mic, Award } from 'lucide-react'; // lucide-react 아이콘으로 변경

export const guideSections = [
  {
    title: "면접 절차",
    icon: List,
    items: [
      "질문 확인 후 15초의 준비 시간이 주어집니다.",
      "답변 녹화가 자동으로 시작됩니다.",
      "답변 완료 후 AI의 피드백을 확인합니다.",
      "모든 질문에 대해 위 과정을 반복합니다.",
    ]
  },
  {
    title: "장비 테스트 가이드",
    icon: Mic,
    items: [
      "카메라와 마이크 접근을 허용해주세요.",
      "본인의 얼굴이 화면 중앙에 잘 보이는지 확인하세요.",
      "목소리가 명확하게 들리는지 확인하세요.",
    ]
  },
  {
    title: "성공적인 면접 팁",
    icon: Award,
    items: [
      "자신감 있고 명확한 목소리로 답변하세요.",
      "카메라 렌즈를 응시하며 아이컨택을 유지하세요.",
      "단정하고 깔끔한 복장을 착용하세요.",
    ]
  }
];
