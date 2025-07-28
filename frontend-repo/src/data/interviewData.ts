// src/data/interviewData.ts
import type { InterviewData } from '@/types/interview';

const commonQuestions = {
  tech: [
    {
      id: 1,
      question: 'React의 상태 관리 라이브러리에 대해 설명해주세요.',
      userAnswer:
        'React의 상태 관리 라이브러리로는 Redux, MobX, Recoil 등이 있습니다. Redux는 중앙 집중식 스토어를 사용하여 예측 가능한 상태 관리를 제공하며, MobX는 반응형 프로그래밍을 기반으로 상태를 관리합니다. Recoil은 Facebook에서 개발한 라이브러리로, 원자적인 상태 단위를 사용하여 더 유연한 상태 관리를 지원합니다.',
      feedback:
        '전반적으로 주요 상태 관리 라이브러리에 대한 이해도가 높습니다. 각 라이브러리의 장단점을 비교하고, 프로젝트의 특성에 따라 어떤 라이브러리를 선택할지에 대한 기준을 추가하면 더 좋은 답변이 될 것입니다.',
      improvements: [
        '각 라이브러리의 구체적인 사용 사례를 들어 설명하기',
        '라이브러리 선택 기준에 대해 구체적으로 언급하기 (e.g., 팀 규모, 프로젝트 복잡도)',
        'Context API와의 비교를 통해 라이브러리 사용의 필요성 강조하기',
      ],
      intent:
        'React 생태계의 주요 상태 관리 도구에 대한 이해도와 프로젝트 적용 능력을 평가하기 위함입니다.',
      modelAnswer:
        'React의 대표적인 상태 관리 라이브러리로는 Redux, MobX, Recoil 등이 있습니다. Redux는 단일 스토어와 순수 함수 리듀서를 통해 상태의 불변성을 유지하고 예측 가능한 상태 관리를 지원하여 대규모 애플리케이션에 적합합니다. MobX는 관찰 가능한(observable) 상태와 반응형(reactive) 파생값을 사용하여 코드를 단순화하고 개발 생산성을 높입니다. Recoil은 원자(atom)와 선택자(selector)를 통해 상태를 분산 관리하여 보일러플레이트를 줄이고 React의 컴포넌트 모델과 잘 어울립니다. 프로젝트의 규모, 복잡도, 팀의 숙련도에 따라 적절한 라이브러리를 선택해야 하며, 간단한 상태 관리는 Context API로도 충분할 수 있습니다.',
      followUpQuestions: [],
    },
    {
      id: 2,
      question: '브라우저 렌더링 과정에 대해 설명해주세요.',
      userAnswer:
        '브라우저 렌더링은 먼저 HTML을 파싱하여 DOM 트리를 만들고, CSS를 파싱하여 CSSOM 트리를 만듭니다. 그런 다음 DOM과 CSSOM을 결합하여 렌더 트리를 생성합니다. 렌더 트리를 기반으로 각 노드의 위치와 크기를 계산하는 레이아웃 과정을 거친 후, 화면에 실제 픽셀을 그리는 페인팅 과정을 통해 최종적으로 사용자에게 보여집니다.',
      feedback:
        '브라우저 렌더링의 핵심 단계를 정확하게 설명했습니다. 각 단계의 최적화 방안이나 리플로우(Reflow), 리페인트(Repaint)와 같은 관련 개념을 추가하면 답변의 깊이를 더할 수 있습니다.',
      improvements: [],
      intent:
        '웹의 근간이 되는 브라우저의 동작 원리에 대한 이해도를 평가하고, 이를 바탕으로 성능 최적화 역량을 가늠하기 위함입니다.',
      modelAnswer:
        '브라우저 렌더링 과정은 다음과 같습니다. 먼저 서버로부터 받은 HTML, CSS, JS 파일을 파싱합니다. HTML은 DOM(Document Object Model) 트리로, CSS는 CSSOM(CSS Object Model) 트리로 변환됩니다. 이 두 트리는 결합하여 렌더링에 필요한 노드만 포함하는 렌더 트리를 생성합니다. 그 후, 각 노드의 화면상 위치와 크기를 정확히 계산하는 레이아웃(또는 리플로우) 단계를 거칩니다. 마지막으로, 계산된 정보를 바탕으로 화면에 실제 픽셀을 채워 넣는 페인트 단계를 통해 콘텐츠가 표시됩니다.',
      followUpQuestions: [],
    },
  ],
  behavioral: [
    {
      id: 3,
      question:
        '가장 어려웠던 프로젝트 경험과 그 해결 과정에 대해 말씀해주세요.',
      userAnswer:
        '이전 회사에서 레거시 시스템을 리액트로 마이그레이션하는 프로젝트가 가장 어려웠습니다. 예상치 못한 사이드 이펙트와 방대한 코드 베이스 때문에 힘들었지만, 동료들과 함께 코드 리뷰와 페어 프로그래밍을 통해 점진적으로 해결해나갔습니다.',
      feedback:
        '어려움을 극복한 경험을 구체적으로 잘 설명했습니다. 특히, 동료와의 협업을 강조한 점이 긍정적으로 평가됩니다.',
      improvements: [
        '어떤 기술적인 결정이 문제 해결에 가장 큰 도움이 되었는지 구체적으로 언급하면 좋습니다.',
        '프로젝트를 통해 개인적으로 성장한 점을 함께 어필하면 더 인상적인 답변이 될 것입니다.',
      ],
      intent:
        '문제 해결 능력과 협업 능력, 그리고 성장 가능성을 종합적으로 평가하기 위함입니다.',
      modelAnswer:
        '가장 어려웠던 프로젝트는 레거시 jQuery 코드로 작성된 대규모 이커머스 플랫폼을 React와 TypeScript 기반의 모던 스택으로 마이그레이션하는 작업이었습니다. 가장 큰 어려움은 테스트 코드가 부재하여 변경에 따른 사이드 이펙트를 예측하기 어렵다는 점이었습니다. 이를 해결하기 위해, 팀원들과 함께 주요 기능에 대한 테스트 코드를 우선적으로 작성하고, 점진적인 리팩토링 전략을 수립했습니다. 매일 아침 스크럼을 통해 진행 상황과 블로커를 공유하고, 코드 리뷰를 통해 서로의 실수를 보완하며 프로젝트를 성공적으로 완수할 수 있었습니다. 이 경험을 통해 기술적인 성장뿐만 아니라, 불확실한 상황에서 팀과 함께 소통하며 문제를 해결해나가는 능력을 기를 수 있었습니다.',
      followUpQuestions: [],
    },
  ],
};

export const mockTechInterview: InterviewData = {
  company: 'TechCorp',
  position: '프론트엔드 개발자',
  type: '기술 면접',
  date: '2024-07-26',
  time: '14:00',
  duration: '30분',
  questions: commonQuestions.tech,
};

export const mockBehavioralInterview: InterviewData = {
  company: 'Innovate Inc.',
  position: '신입 개발자',
  type: '인성 면접',
  date: '2024-07-25',
  time: '11:00',
  duration: '20분',
  questions: commonQuestions.behavioral,
};

export const interviewDataMap = {
  tech: mockTechInterview,
  behavioral: mockBehavioralInterview,
  general: mockTechInterview,
};
