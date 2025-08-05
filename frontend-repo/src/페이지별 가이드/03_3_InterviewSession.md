# 03_3. 면접 진행 페이지 (Interview Session)

## 1. 개요

사용자가 AI와 실시간으로 모의 면접을 진행하는 핵심 페이지입니다. OpenVidu를 통해 사용자의 영상과 음성을 녹화하며, 정해진 질문에 따라 면접이 진행됩니다.

## 2. 주요 기능 및 구성 요소

### 2.1. 페이지 진입 및 초기화 (`InterviewSessionPage.tsx`)

- **고유 세션 ID 생성**: 페이지에 진입할 때마다 `createRoundSessionId` 유틸 함수를 통해 해당 면접의 고유한 ID(`sessionId`)를 생성합니다. 이 ID는 OpenVidu 세션 연결 및 결과 식별에 사용됩니다.
- **컴포넌트 호출**: 생성된 `sessionId`와 URL에서 가져온 `interviewType`을 `InterviewSession` 컴포넌트에 props로 전달합니다.

### 2.2. 면접 진행 로직 (`InterviewSession.tsx`)

- **상태 관리 (`useReducer`)**: 면접의 전체 흐름(로딩, 답변 중, 완료)을 `interviewReducer`를 통해 관리합니다.
  - `step`: `'loading'`, `'answering'`, `'complete'` 상태를 가집니다.
  - `questions`: API로부터 받아온 질문 목록입니다.
  - `currentQuestionIndex`: 현재 진행 중인 질문의 인덱스입니다.
  - `remainingTime`: 현재 질문의 남은 답변 시간입니다.

- **데이터 Fetching (`useQuery`)**:
  - `getInterviewQuestionsAPI`를 호출하여 `interviewType`에 맞는 면접 질문 목록을 비동기적으로 가져옵니다.
  - PT 면접(`presentation`)의 경우 API를 호출하지 않습니다.

- **WebRTC 연동 (`useOpenVidu.ts`)**:
  - `useOpenVidu` 커스텀 훅을 사용하여 OpenVidu 서버와의 WebRTC 연결을 관리합니다.
  - `joinSession()`: 컴포넌트 마운트 시 OpenVidu 세션에 참여하고, 사용자의 카메라/마이크를 가져와 `publisher`로 설정합니다.
  - `leaveSession()`: 컴포넌트 언마운트 시 세션 연결을 종료합니다.

### 2.3. UI 구성 요소

- **Header**: 현재 진행률을 보여주는 `ProgressBar`와 안내 문구가 포함된 헤더.
- **면접 화면 (인성/직무)**:
  - **좌측 패널**:
    - `UserVideo`: OpenVidu `publisher`를 통해 받은 사용자의 실시간 비디오 화면을 표시합니다.
    - '다음 질문으로' 버튼: 클릭 시 `NEXT_QUESTION` 액션을 디스패치하여 다음 질문으로 넘어갑니다.
  - **우측 패널 (`InterviewerPanel`)**:
    - 현재 질문 내용과 남은 답변 시간을 타이머 형태로 보여줍니다.
- **PT 면접 화면 (`PTInterviewLayout.tsx`)**:
  - `interviewType`이 'presentation'일 경우 렌더링되는 전용 레이아웃입니다.
  - **좌측**: 문제 설명(`ProblemStatement`)과 실시간으로 필기할 수 있는 `Whiteboard`가 배치됩니다.
  - **우측**: 사용자 비디오 화면(`UserVideo`)과 '발표 완료' 버튼이 있습니다.
- **로딩 및 에러 화면**:
  - `useQuery`의 `isLoading`, `isError` 상태에 따라 "면접 준비 중..." 또는 "질문 로딩 실패" 메시지를 표시합니다.

### 2.4. 면접 완료 (`CompletionScreen.tsx`)

- **기능**: 모든 질문에 대한 답변이 끝나거나 시간이 초과되면 `step`이 'complete'로 변경되어 `CompletionScreen` 컴포넌트가 렌더링됩니다.
- **UI**: "면접 완료!" 메시지와 함께 결과 페이지로 이동할 수 있는 버튼을 제공합니다.
- **페이지 이동**: '상세 결과 보기' 버튼 클릭 시, `resultId`(페이지 진입 시 생성된 `sessionId`)를 URL 경로에 포함하여 결과 상세 페이지(`/results/{resultId}`)로 이동합니다.
