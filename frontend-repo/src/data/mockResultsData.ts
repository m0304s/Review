// src/data/mockResultsData.ts
import type { Result } from '@/types/result';
import { mockUser } from './mockUserData';

export const mockResultsData: Result[] = [
  {
    id: '1',
    userId: String(mockUser.id),
    interviewType: '기술 면접',
    interviewDate: '2024년 7월 25일',
    time: '오후 2:00',
    duration: '30분',
    overallScore: 85,
    company: 'TechCorp',
    position: '프론트엔드 개발자',
    summary:
      'React의 상태 관리와 렌더링 최적화에 대한 이해도가 높으나, 네트워크 요청 처리의 에러 핸들링 부분에서 약간의 보완이 필요합니다.',
    questions: [
      {
        questionId: 'q1',
        questionText: 'React의 가상 DOM(Virtual DOM)에 대해 설명해주세요.',
        answerVideoUrl: 'https://storage.example.com/video/answer1.mp4',
        feedback:
          '가상 DOM의 개념과 작동 원리에 대해 정확하게 설명했습니다. 특히, 실제 DOM과의 차이점을 잘 강조했습니다.',
        score: 90,
        userAnswer:
          '가상 DOM은 실제 DOM의 복사본으로, 변경 사항이 있을 때마다 전체 UI를 다시 렌더링하는 대신 변경된 부분만 효율적으로 업데이트하기 위해 사용됩니다. React는 상태가 변경되면 가상 DOM을 업데이트하고, 이전 가상 DOM과 비교하여 차이점을 계산한 후, 그 차이점만 실제 DOM에 적용합니다.',
        improvements: [
          'Diffing 알고리즘에 대한 간략한 언급을 추가하면 더 전문적으로 보일 수 있습니다.',
          'Batch Update에 대한 내용을 덧붙이면 이해도를 더 어필할 수 있습니다.',
        ],
        intent:
          'React의 핵심 개념과 성능 최적화 원리에 대한 이해도를 평가하기 위함입니다.',
        modelAnswer:
          '가상 DOM(Virtual DOM)은 실제 DOM 트리를 추상화하여 메모리에 저장한 JavaScript 객체입니다. React에서 상태 변경이 발생하면, 새로운 가상 DOM 트리가 생성되고 이전 가상 DOM 트리와 비교(Diffing)하여 변경된 부분만 찾아냅니다.',
        emotionAnalysis: {
          labels: ['침착', '집중', '자신감'],
          data: [60, 25, 15],
        },
        followUpQuestions: [
          {
            questionId: 'q1-1',
            questionText:
              '그렇다면, React가 항상 빠르다고 할 수 있을까요? 가상 DOM이 오히려 성능을 저하시키는 경우도 있을까요?',
            userAnswer:
              '음... 대부분의 경우 가상 DOM이 더 빠르다고 알고 있습니다. 하지만 아주 간단한 UI나, 변경이 거의 없는 정적인 페이지의 경우에는 가상 DOM을 사용하는 오버헤드가 더 클 수도 있을 것 같습니다.',
            feedback:
              '좋은 지적입니다. 가상 DOM의 오버헤드 가능성에 대해 인지하고 있는 점이 긍정적입니다.',
            improvements: [
              '구체적인 예시를 들어 설명하면 답변이 더 설득력 있을 것입니다. (예: 초당 수십 번 업데이트되는 데이터 시각화)',
            ],
            intent:
              '기술의 장단점을 명확히 이해하고 있는지, 맹목적으로 기술을 맹신하지는 않는지 확인하기 위함입니다.',
            modelAnswer:
              '반드시 그렇지는 않습니다. 가상 DOM 자체도 메모리를 차지하고 Diffing 알고리즘을 실행하는 비용이 발생합니다. 따라서, 아주 간단하고 업데이트가 거의 없는 페이지에서는 가상 DOM의 이점보다 오버헤드가 더 클 수 있습니다.',
          },
        ],
      },
      {
        questionId: 'q2',
        questionText:
          'useEffect 훅의 의존성 배열(dependency array)은 어떤 역할을 하나요?',
        answerVideoUrl: 'https://storage.example.com/video/answer2.mp4',
        feedback:
          '의존성 배열의 기본 역할은 잘 설명했지만, 빈 배열([])일 때와 배열이 없을 때의 차이점에 대한 설명이 조금 부족했습니다.',
        score: 80,
        userAnswer:
          'useEffect의 두 번째 인자로 전달되는 배열로, 이 배열 안의 값이 변경될 때만 useEffect의 콜백 함수가 실행되도록 하는 역할을 합니다.',
        improvements: [
          '의존성 배열이 없는 경우(렌더링마다 실행), 빈 배열인 경우(마운트 시 1회 실행), 값이 있는 경우(해당 값 변경 시 실행) 세 가지 케이스를 명확히 구분하여 설명하면 좋습니다.',
        ],
        intent:
          'React 훅의 작동 원리와 렌더링 최적화에 대한 이해도를 평가하기 위함입니다.',
        modelAnswer:
          'useEffect의 의존성 배열은 훅의 콜백 함수가 실행되는 시점을 제어하는 역할을 합니다. React는 렌더링 이후, 의존성 배열에 포함된 값들이 이전 렌더링 때와 비교하여 변경되었을 경우에만 콜백 함수를 실행합니다.',
        emotionAnalysis: {
          labels: ['집중', '고민', '침착'],
          data: [70, 20, 10],
        },
        followUpQuestions: [],
      },
    ],
    emotionData: {
      labels: ['침착', '집중', '자신감', '고민'],
      datasets: [
        {
          label: '면접 전체 감정 변화',
          data: [55, 30, 10, 5],
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
        },
      ],
    },
  },
  // --- PT 면접 결과 목업 데이터 추가 ---
  {
    id: 'pt-1',
    userId: String(mockUser.id),
    interviewType: 'PT 면접',
    interviewDate: '2024년 7월 28일',
    time: '오전 11:00',
    duration: '15분',
    overallScore: 91,
    company: 'Innovate Inc.',
    position: '신입 개발자',
    summary:
      '문제에 대한 이해도가 높고, 제시된 제약 조건 내에서 합리적인 아키텍처를 설계했습니다. 특히 기술 선택의 이유를 명확하게 설명하는 능력이 뛰어납니다.',
    questions: [
      {
        questionId: 'ptq1',
        questionText: '신규 서비스 아키텍처 설계',
        answerVideoUrl: 'https://storage.example.com/video/pt-answer1.mp4',
        feedback:
          'MSA의 장단점을 명확히 이해하고 있으며, 각 컴포넌트의 역할을 잘 분리하여 설계했습니다. 특히 API Gateway와 Service Discovery 패턴을 적용한 점이 인상적입니다.',
        score: 91,
        userAnswer:
          '발표 내용에 대한 STT 변환 텍스트가 여기에 표시됩니다. 사용자는 월 100만 트래픽을 감당하기 위해 마이크로서비스 아키텍처(MSA)를 제안했습니다...',
        improvements: [
          '비용 효율성 측면에서 서버리스(Serverless) 아키텍처와의 비교 분석을 추가하면 더 좋았을 것입니다.',
          '데이터베이스 샤딩(Sharding) 전략에 대해 조금 더 구체적으로 설명했다면 완벽했을 것입니다.',
        ],
        intent:
          '복잡한 문제 상황을 분석하고, 기술적인 해결책을 논리적으로 설계 및 설명하는 능력을 종합적으로 평가하기 위함입니다.',
        modelAnswer:
          '최적의 아키텍처는 MSA를 기반으로, 각 서비스는 Docker 컨테이너로 패키징하고 Kubernetes를 통해 오케스트레이션합니다. API Gateway를 두어 인증 및 라우팅을 중앙 관리하고, 서비스 간 통신은 gRPC를 사용하며, Service Discovery를 위해 Consul이나 Eureka를 도입합니다...',
        emotionAnalysis: {
          labels: ['집중', '자신감', '논리적'],
          data: [50, 40, 10],
        },
        whiteboardSnapshotUrl:
          'https://images.unsplash.com/photo-1556740758-90de374c12ad?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        followUpQuestions: [],
      },
    ],
    emotionData: {
      labels: ['집중', '자신감', '논리적'],
      datasets: [
        {
          label: 'PT 면접 전체 감정 변화',
          data: [50, 40, 10],
          borderColor: 'rgb(153, 102, 255)',
          backgroundColor: 'rgba(153, 102, 255, 0.5)',
        },
      ],
    },
  },
];
