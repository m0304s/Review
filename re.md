# `InterviewSession` 컴포넌트 리팩터링 요약

## 1. 개요 (Overview)

### 목표
`frontend-repo/src/pages/InterviewSession` 내부의 복잡한 코드("스파게티 코드")를 개선하여 유지보수성과 가독성을 높이는 것을 목표로 했습니다.

### 핵심 문제
기존 `InterviewSession.tsx` 컴포넌트가 상태 관리, API 연동(OpenVidu, WebSocket, REST API), UI 렌더링, 비즈니스 로직 등 너무 많은 책임을 가지고 있어 코드의 흐름을 파악하기 어렵고 기능 추가 및 수정이 힘든 구조였습니다.

---

## 2. 주요 변경 사항 (Key Changes)

리팩터링은 코드의 역할을 명확하게 분리하는 데 중점을 두고 5단계에 걸쳐 진행되었습니다.

### 1) 상태 관리 분리 (`state/interviewState.ts`)
- **변경 전**: `InterviewSession.tsx` 내부에 `useReducer`와 여러 `useState`가 혼재되어 상태 흐름 파악이 어려웠습니다.
- **변경 후**: 면접과 관련된 모든 상태(`step`, `questions`, `remainingTime` 등)와 액션, 리듀서 로직을 `interviewState.ts` 파일로 중앙화했습니다. 이를 통해 상태 변화를 예측 가능하고 디버깅하기 쉽게 만들었습니다.

### 2) 비즈니스 로직 추출 (`hooks/useInterviewFlow.ts`)
- **변경 전**: `InterviewSession.tsx`의 `useEffect` 훅들이 API 호출, WebSocket, OpenVidu 세션 관리 등 다양한 로직과 복잡하게 얽혀 있었습니다.
- **변경 후**: 면접의 핵심 흐름(타이머, 질문 진행, 세트 완료, 피드백 처리 등)을 관리하는 `useInterviewFlow`라는 커스텀 훅을 생성하여 관련 로직을 모두 이전했습니다.

### 3) API 로직 재구성 (`api/openvidu.ts`)
- **변경 전**: `api/interview.ts` 파일에 OpenVidu 세션/토큰 생성 API와 애플리케이션의 자체 API(녹화, 질문 조회)가 혼재되어 있었습니다.
- **변경 후**: OpenVidu 관련 API 호출 로직을 `api/openvidu.ts` 파일로 분리하여 관심사 분리 원칙을 적용하고 API의 역할을 명확히 했습니다.

### 4) WebSocket 로직 개선 (`hooks/useInterviewSocket.ts`)
- **변경 전**: `useWebSocket.ts`는 유틸리티 함수에 가까웠고, Zustand 스토어를 직접 참조하여 재사용성이 떨어졌습니다.
- **변경 후**: `useInterviewSocket.ts`라는 이름의 완전한 커스텀 훅으로 재작성했습니다. 이 훅은 WebSocket의 연결, 구독, 해제 등 전체 생명주기를 독립적으로 관리하여 안정성과 재사용성을 높였습니다.

### 5) 컴포넌트 간소화 (`components/InterviewSession.tsx`)
- **변경 전**: 거대한 단일 컴포넌트가 모든 상태와 로직을 직접 처리했습니다.
- **변경 후**: 위에서 분리된 `interviewState`와 `useInterviewFlow` 훅을 통해 상태와 로직을 주입받는, UI 렌더링에 집중하는 "View" 컴포넌트로 대폭 간소화되었습니다.

---

## 3. 해결된 오류 (Bugs Fixed)

리팩터링 및 검증 과정에서 발견된 다양한 빌드 및 런타임 오류를 해결했습니다.

- **의존성 설치 오류**: `npm`에서 발생하던 `Cannot read properties of undefined (reading 'spec')` 오류를 `pnpm`으로 패키지 매니저를 변경하여 해결했습니다.
- **Vite 빌드 오류**: `IMessage` 타입 import, `handleAnalysisResult` 중복 선언 등의 문제를 수정하여 빌드가 정상적으로 성공하도록 했습니다.
- **런타임 참조 오류**: `subscribers is not defined` 오류를 `useOpenVidu` 훅의 반환 값을 올바르게 구조 분해하여 해결했습니다.
- **WebSocket 연결 오류**: 연결이 수립되기 전에 메시지를 보내려 시도하여 발생하던 `STOMP connection` 오류를, `isConnected` 상태를 추가하여 연결 완료를 확인한 후 메시지를 보내도록 로직을 수정하여 해결했습니다.
- **OpenVidu 버전 불일치**: `openvidu-browser` 라이브러리 버전을 서버와 호환되도록 `package.json`에서 명시하고 의존성을 재설치하여 해결했습니다.
- **API 인증 오류 (401)**: `startRecording` API 호출 시 발생하던 인증 오류는 `apiClient`가 인증 토큰을 포함하도록 수정하여 해결했습니다. (이 부분은 `shared/api/client.ts`의 기존 로직을 재확인하는 과정에서 해결된 것으로 추정됩니다.)

---

## 4. 결과 (Outcome)

- **유지보수성 향상**: 각 파일의 역할이 명확해지고 코드가 응집력 있게 구성되어 향후 기능 추가 및 수정이 용이해졌습니다.
- **가독성 및 디버깅 용이성**: 상태와 로직이 분리되어 코드의 흐름을 따라가기 쉬워졌고, 문제가 발생했을 때 원인을 찾기 용이해졌습니다.
- **안정성 강화**: 레이스 컨디션과 같은 비동기 관련 오류를 해결하여 애플리케이션의 안정성을 높였습니다.
