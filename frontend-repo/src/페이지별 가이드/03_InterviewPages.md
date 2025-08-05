# 페이지 가이드: 03. 면접 페이지 (Interview Pages)

## 1. 개요

면접 페이지는 **Re:View** 서비스의 핵심 기능으로, 사용자가 면접 유형을 선택하고 실제 AI 면접을 진행하는 모든 과정을 담당합니다. 실시간 영상 녹화와 단계별 상태 전환 등 복잡한 상호작용을 관리합니다.

-   **파일 경로**:
    -   `src/pages/interview/InterviewGuidePage.tsx`
    -   `src/pages/interview/InterviewSessionPage.tsx`
-   **URL 경로**: `/interview`, `/interview/session`

## 2. 주요 기능

-   **면접 준비**: 면접 유형(기술, 인성, PT) 선택, 카메라 영상 확인 및 **마이크 음성 파형을 통한 실시간 입력 시각화** 등 장비 테스트
-   **면접 진행**:
    -   질문 확인 및 답변 준비 시간 (카운트다운)
    -   웹캠을 이용한 답변 영상 실시간 녹화 (`WebRTC` API 활용)
    -   다음 질문으로 이동 또는 현재 질문 재시도
-   **실시간 피드백**: 각 질문에 대한 답변이 끝나면 AI가 분석한 피드백을 즉시 확인

## 3. 기술적 구현 상세

### 가. 상태 관리

면접 세션의 복잡한 상태 변화를 안정적으로 관리하기 위해 `TanStack Query`와 `useReducer`를 조합하여 사용합니다.

-   **서버 상태 (TanStack Query)**:
    -   `useQuery`: `InterviewSession` 컴포넌트가 마운트될 때 `getInterviewQuestionsAPI`를 호출하여 선택된 면접 유형에 맞는 질문 목록을 서버로부터 비동기적으로 가져옵니다. 가져온 데이터는 TanStack Query에 의해 캐싱되어 안정적으로 관리됩니다.

-   **컴포넌트 내부 상태 (useReducer)**:
    -   `InterviewSession.tsx` 내부에 `interviewReducer`를 정의하여 면접의 복잡한 상태 흐름을 **상태 머신(State Machine)** 형태로 관리합니다.
    -   **관리 상태**: `step`('prepare' → 'answer' → 'feedback' → 'complete'), `questions` 배열, `currentQuestionIndex`, `countdown` 등
    -   `dispatch`를 통해 상태 변경을 중앙에서 관리함으로써, 복잡한 비동기 이벤트(데이터 로딩, 타이머, 사용자 입력)가 얽힌 상황에서도 상태를 예측 가능하고 일관되게 유지합니다.

### 나. 주요 컴포넌트

-   `InterviewGuidePage.tsx`: 면접 시작 전 유의사항을 안내하고 `DeviceTestSection`을 통해 장비 테스트를 제공합니다.
-   `DeviceTestSection.tsx`: `getUserMedia`를 통해 카메라/마이크 권한을 확인하고, **Web Audio API와 Canvas를 사용하여 마이크 입력을 실시간 파형으로 시각화**하여 보여줍니다.
-   `InterviewSessionPage.tsx`: 실제 면접이 진행되는 페이지로, `InterviewSession` 컴포넌트를 렌더링하는 래퍼(Wrapper) 역할을 합니다.
-   `InterviewSession.tsx`: 면접의 전체 로직과 상태(`useQuery`, `useReducer`)를 관리하는 핵심 컨테이너 컴포넌트입니다.
-   `ProgressBar.tsx`: 전체 질문 중 현재 진행 상황을 시각적으로 보여주는 UI 컴포넌트입니다.
-   `QuestionCard.tsx`: 현재 질문 텍스트와 답변 준비 카운트다운 타이머를 표시합니다.
-   `VideoRecorder.tsx`: 브라우저의 `WebRTC` API를 활용하여 사용자의 웹캠 영상을 녹화하고, 녹화 중지 시 `onStop` 콜백을 호출합니다.
-   `FeedbackDisplay.tsx`: 녹화가 완료된 후, 해당 질문에 대한 AI 피드백을 보여주고 다음 행동(재시도, 다음 질문)을 선택하는 버튼을 제공합니다.
-   `CompletionScreen.tsx`: 모든 면접 질문이 완료되었을 때 표시되는 결과 요약 화면입니다.

### 다. 데이터 흐름 (면접 세션 예시)

1.  **데이터 Fetching**: `InterviewSession` 컴포넌트의 `useQuery`가 `getInterviewQuestionsAPI`를 호출하여 면접 질문 데이터를 가져옵니다.
2.  **상태 초기화**: 데이터 로딩이 성공하면, `useEffect`가 `dispatch({ type: 'SET_QUESTIONS', ... })`를 호출하여 받아온 질문 목록을 `useReducer`의 상태에 저장합니다.
3.  **카운트다운 시작**: `questions` 상태가 업데이트되면, 카운트다운 로직을 담당하는 `useEffect`가 활성화되어 3초의 준비 시간을 셉니다.
4.  **상태 전환 (prepare → answer)**: 카운트다운이 0이 되면 `dispatch({ type: 'START_ANSWER' })`가 호출되어 `step` 상태가 'answer'로 변경됩니다.
5.  **녹화 시작**: `step` 상태가 'answer'로 변경됨에 따라 `VideoRecorder` 컴포넌트가 화면에 렌더링되고, 사용자의 답변 녹화를 시작합니다.
6.  **상태 전환 (answer → feedback)**: 사용자가 녹화를 중지하면 `VideoRecorder`의 `onStop` 콜백이 `dispatch({ type: 'ANSWER_COMPLETE' })`를 호출하여 `step` 상태를 'feedback'으로 변경합니다.
7.  **피드백 표시**: `step` 상태가 'feedback'으로 변경됨에 따라 `FeedbackDisplay` 컴포넌트가 렌더링되어 AI 분석 결과를 보여줍니다.
8.  **다음 질문/종료**: 사용자가 '다음 질문으로' 버튼을 클릭하면 `dispatch({ type: 'NEXT_QUESTION' })`이 호출되어 `currentQuestionIndex`를 증가시키고, 3번 과정부터 다시 반복합니다. 모든 질문이 끝나면 `step`은 'complete'가 됩니다.
