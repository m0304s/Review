// src/data/landingPageData.ts

export const featuresData = [
  {
    imgSrc: '/interview1.png',
    alt: '두 사람이 마주앉아 진지하게 대화하는 인성 면접 모습',
    title: '인성 면접',
    description:
      '가치관·커뮤니케이션을 파악하는 질문을 개인화하여 제시하고, AI가 표정·시선·목소리를 분석해 신뢰감 있는 태도로 다듬어 드립니다.',
    modalContent: {
      title: '반복 연습 + AI 피드백으로 “내 이야기”를 설득력 있게',
      details: [
        '모의 면접 → 즉시 피드백 → 재연습의 사이클로, 답변 내용과 비언어 신호(표정·시선·말속도)를 함께 교정합니다.',
        '필요한 주제만 뽑아 연습할 수 있도록 질문을 개인화하고, 약점 태그(장점 질문 약함, 갈등 사례 빈약 등)로 보완 루틴을 추천합니다.',
        'STAR 구조 템플릿과 핵심 문장 힌트를 제공해, 장황함은 줄이고 “핵심 메시지 + 근거” 중심으로 다시 말하게 훈련합니다.'
      ]
    }
  },
  {
    imgSrc: '/interview3.png',
    alt: '개발자가 노트북을 앞에 두고 기술 면접을 준비하는 모습',
    title: '직무 면접',
    description:
      '실전과 유사한 문제와 과제를 반복 훈련하고, AI가 논리 전개와 답변 구조·음성 전달력을 함께 평가해 직무 적합성을 선명하게 보여줍니다.',
    modalContent: {
      title: '실전형 모의 면접으로 문제 해결력과 설명력을 동시 강화',
      details: [
        '자료구조/알고리즘/시스템 설계 등 역할별 예상 질문을 단계별 난이도로 제공하고, 재도전 시 문항을 변형해 과적응을 방지합니다.',
        '풀이 설명 리플레이(음성·자막)를 제공하여 “왜 그렇게 설계했는가”를 매끄럽게 말하는 연습을 반복합니다.',
        'AI가 논리 흐름(가정→선택→근거)과 용어 정확성, 말의 속도/강세를 점수화해 개선 우선순위를 제시합니다.'
      ]
    }
  },
  {
    imgSrc: '/interview2.png',
    alt: '한 사람이 차트가 띄워진 화면 앞에서 발표하는 모습',
    title: 'PT 면접',
    description:
      '자료 공유로 실전처럼 발표를 진행하고, AI가 시선 처리·제스처·발음·억양을 분석해 설득력과 전달력을 체계적으로 끌어올립니다.',
    modalContent: {
      title: '슬라이드가 아닌 “메시지”가 보이도록 코칭합니다',
      details: [
        '후킹 오프닝–문제 정의–해결–임팩트의 4단 구조 템플릿과 타이밍 가이드를 제공해 흐름을 단단히 잡아드립니다.',
        '발화 속도/쉼/강조 구간을 시각화하고, 시선 분배와 손 제스처 타이밍을 프레임별로 체크해 즉시 수정합니다.',
        '예상 질의응답을 개인화해 생성하고, 꼬리 질문 대응 스크립트를 반복 연습해 흔들림 없는 마무리를 준비합니다.'
      ]
    }
  }
];



export const howToSectionsData = [
  {
    title: "준비 단계",
    subtitle: "해당 페이지 사용 방법?",
    description:
      "면접 유형 선택부터 장비 점검·자료 업로드까지 단계별로 준비해, 맞춤 질문과 안정적인 시작을 지원합니다.",
    imageUrl:
      "https://images.unsplash.com/photo-1516542076529-1ea3854896f2?q=80&w=2071&auto=format&fit=crop",
    imageAlt: "면접 준비를 위해 노트북과 서류가 놓인 책상 이미지",
    imagePosition: 'right' as const
  },
  {
    title: "면접 진행",
    subtitle: "실전과 동일한 흐름으로 연습",
    description:
      "실시간 화상 면접에서 답변을 녹화하며, AI가 표정·목소리를 분석해 즉시 피드백을 제공합니다.",
    imageUrl:
      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=2400&auto=format&fit=crop",
    imageAlt: "정장을 입은 지원자가 웹캠을 응시하며 화상 면접을 진행하는 장면",
    imagePosition: 'left' as const
  },
  {
    title: "결과 분석",
    subtitle: "개선 방향을 바로 도출",
    description:
      "AI 분석으로 강·약점을 시각화하고, 개인 맞춤형 개선 포인트와 재연습 방향을 제안합니다.",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "다양한 데이터 분석 그래프가 보이는 화면 이미지",
    imagePosition: 'right' as const
  }
];



export const testimonialsData = [
  {
    quote: "실전처럼 연습할 수 있어서 자신감이 생겼습니다.",
    author: "박희재",
    title: "취업 준비생",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg"
  },
  {
    quote: "AI 피드백이 구체적이라 개선 방향이 명확했어요.",
    author: "권인",
    title: "이직 준비 디자이너",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg"
  },
  {
    quote: "면접 전 긴장감을 줄이는 데 큰 도움이 됐습니다.",
    author: "김민석",
    title: "팀장",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg"
  },
  {
    quote: "표정과 말투까지 분석해줘서 좋았습니다.",
    author: "최민석",
    title: "개발자",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg"
  },
  {
    quote: "편리한 인터페이스 덕분에 연습이 즐거웠습니다.",
    author: "이아현",
    title: "이직 준비 디자이너",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg"
  },
  {
    quote: "면접 준비 과정을 체계적으로 관리할 수 있었어요.",
    author: "이희산",
    title: "강사",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg"
  }
];

export const heroSlidesData = [
  {
    title: 'AI 면접, 합격의 지름길',
    subtitle: 'AI 기반 개인 맞춤형 코칭으로 완벽한 면접 준비',
    imageUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=2069&auto=format&fit=crop',
  },
  {
    title: '실전처럼 연습하고, 전문가처럼 분석받으세요',
    subtitle: '실시간 표정, 목소리, 제스처 분석으로 개선점을 찾아보세요',
    imageUrl: 'https://images.unsplash.com/photo-1556742212-5b321f3c261b?q=80&w=2070&auto=format&fit=crop',
  },
  {
    title: '당신의 잠재력을 깨우는 시간',
    subtitle: '체계적인 질문과 답변 관리로 면접 자신감을 높여보세요',
    imageUrl: 'https://images.unsplash.com/photo-1573496130407-57329f01f769?q=80&w=2069&auto=format&fit=crop',
  },
];

export const sectionDetails = [
    { id: 'hero', label: '소개' },
    { id: 'features', label: '주요 기능' },
    { id: 'how-to', label: '사용 방법' },
    { id: 'testimonials', label: '사용자 후기' },
    { id: 'cta-section', label: '시작하기' },
];

export const interviewTags = ['#기술면접', '#인성면접', '#신입', '#경력', '#외국계', '#IT/개발'];