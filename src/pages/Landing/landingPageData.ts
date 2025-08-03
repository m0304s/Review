// src/data/landingPageData.ts

export const featuresData = [
  {
    imgSrc: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=800&q=80",
    alt: "두 사람이 마주앉아 진지하게 대화하는 인성 면접 모습",
    title: "인성 면접",
    description: "가치관과 직무 적합성을 파악하는 체계적인 질문에 답변하며, AI가 표정과 목소리를 분석하여 신뢰감 있는 태도를 코칭합니다.",
    modalContent: {
      title: "AI와 함께 당신의 잠재력을 증명하세요",
      details: [
        "Re:View의 AI 인성 면접은 당신의 경험과 가치관이 지원하는 직무와 어떻게 연결되는지 효과적으로 보여줄 수 있도록 돕습니다.",
        "단순히 답변 내용뿐만 아니라, 비언어적 요소까지 종합적으로 분석하여 면접관에게 신뢰를 줄 수 있는 태도를 완성시켜 드립니다.",
        "STAR 기법(Situation, Task, Action, Result)에 기반한 구조적인 답변을 연습하고, AI의 피드백을 통해 논리적인 스토리텔링 능력을 강화해 보세요."
      ]
    }
  },
  {
    imgSrc: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=800&q=80",
    alt: "개발자가 노트북으로 코딩 테스트를 진행하는 모습",
    title: "직무 면접",
    description: "실제와 유사한 기술 질문과 코딩 환경을 통해 문제 해결 능력을 증명하고, AI가 답변의 논리성과 효율성을 분석합니다.",
    modalContent: {
        title: "실전과 같은 환경에서 기술 역량을 뽐내세요",
        details: [
            "자료구조, 알고리즘, 시스템 디자인 등 실제 기업에서 출제되는 다양한 유형의 기술 질문에 대비할 수 있습니다.",
            "내장된 코딩 테스트 환경에서 직접 코드를 작성하며 문제 해결 과정을 보여주고, AI는 코드의 효율성, 가독성, 그리고 문제 해결 접근 방식까지 심층적으로 분석합니다.",
            "단순히 정답을 맞추는 것을 넘어, 자신의 풀이 과정을 논리적으로 설명하는 연습을 통해 면접관을 설득할 수 있는 기술 커뮤니케이션 능력을 향상시키세요."
        ]
    }
  },
  {
    imgSrc: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80",
    alt: "한 사람이 차트가 띄워진 화면 앞에서 발표하는 모습",
    title: "PT 면접",
    description: "자료를 화면에 공유하며 발표하는 상황을 연습합니다. AI가 시선 처리, 제스처, 발음의 정확성을 분석하여 설득력을 높여줍니다.",
    modalContent: {
        title: "AI 코칭으로 청중을 사로잡는 발표 전문가로 거듭나세요",
        details: [
            "준비한 발표 자료(PDF, 이미지)를 직접 화면에 공유하며 실전처럼 발표 연습을 진행할 수 있습니다.",
            "AI가 실시간으로 시선 처리, 목소리 톤의 변화, 제스처의 적절성, 그리고 발음의 명확성까지 정밀하게 분석하여 개선점을 찾아줍니다.",
            "논리적인 내용 전개뿐만 아니라, 자신감 있는 태도와 안정적인 발표 스킬을 통해 당신의 아이디어를 명확하고 설득력 있게 전달하는 능력을 완성하세요."
        ]
    }
  }
];


export const howToSectionsData = [
  {
    title: "준비 단계",
    subtitle: "해당 페이지 사용 방법?",
    description: "면접 유형 선택부터 문서 업로드까지, 체계적인 준비 과정을 통해 완벽한 면접 준비를 도와드립니다.",
    imageUrl: "https://images.unsplash.com/photo-1516542076529-1ea3854896f2?q=80&w=2071&auto=format&fit=crop",
    imageAlt: "면접 준비를 위해 노트북과 서류가 놓인 책상 이미지",
    imagePosition: 'right' as const
  },
  {
    title: "면접 진행",
    subtitle: "면접 준비의 모든 것",
    description: "실시간 화상 면접을 통해 실제 면접과 동일한 환경에서 연습하고, AI가 실시간으로 분석하여 즉시 피드백을 제공합니다.",
    imageUrl: "https://images.unsplash.com/photo-1505330622279-bf7d7fc918f4?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "노트북으로 화상 면접을 진행하는 모습의 이미지",
    imagePosition: 'left' as const
  },
  {
    title: "결과 분석",
    subtitle: "면접 준비의 모든 것",
    description: "약점과 강점을 파악해 다양한 정보를 제공합니다. AI 분석을 통해 개인 맞춤형 피드백과 개선 방안을 제시하여 면접 실력 향상을 도와드립니다.",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "다양한 데이터 분석 그래프가 보이는 화면 이미지",
    imagePosition: 'right' as const
  }
];

export const testimonialsData = [
  {
    quote: "리.뷰.좋.아.",
    author: "박희재",
    title: "취업 준비생",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg"
  },
  {
    quote: "암온더넥스트레벨.",
    author: "권인",
    title: "이직 준비중인 디자이너",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg"
  },
  {
    quote: "뉴진스포에버.",
    author: "김민석",
    title: "신입 개발자",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg"
  },
  {
    quote: "ai가나인가내가ai인가",
    author: "최민석",
    title: "취업 준비생",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg"
  },
  {
    quote: "리뷰가 편했어요.",
    author: "이아현",
    title: "이직 준비중인 디자이너",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg"
  },
  {
    quote: "낋여오너라",
    author: "이희산",
    title: "신입 개발자",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg"
  }
];


export const footerLinks = {
  solutions: [
    { name: '마케팅', href: '#' },
    { name: '분석', href: '#' },
    { name: '커머스', href: '#' },
    { name: '인사이트', href: '#' },
  ],
  support: [
    { name: '가격', href: '#' },
    { name: '문서', href: '#' },
    { name: '가이드', href: '#' },
    { name: 'API 상태', href: '#' },
  ],
  company: [
    { name: 'About', href: '#' },
    { name: '블로그', href: '#' },
    { name: '채용', href: '#' },
    { name: '언론', href: '#' },
  ],
  legal: [
    { name: 'Claim', href: '#' },
    { name: '개인정보보호', href: '#' },
    { name: '이용약관', href: '#' },
  ],
};