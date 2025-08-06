# 03_3. 면접 진행 페이지 (Interview Session)

## 1. 개요

사용자가 AI와 실시간으로 모의 면접을 진행하는 핵심 페이지입니다. OpenVidu를 통해 사용자의 영상과 음성을 녹화하며, 정해진 질문에 따라 면접이 진행됩니다. 각 질문마다 별도의 OpenVidu 세션이 생성 및 관리됩니다.

## 2. 주요 기능 및 구성 요소

### 2.1. 페이지 진입 및 초기화 (`InterviewSessionPage.tsx`)

- **면접 설정 값 전달**: 이전 페이지(면접 설정)에서 URL 쿼리 파라미터로 넘겨준 면접 유형(`type`), 채용 공고 ID(`recruitUuid`), 이력서 ID(`resumeUuid`) 등의 `interviewSettings`를 읽어옵니다.
- **컴포넌트 호출**: 읽어온 `interviewSettings` 객체 전체를 `InterviewSession` 컴포넌트에 props로 전달합니다.

### 2.2. 면접 진행 로직 (`InterviewSession.tsx`)

- **상태 관리 (`useReducer`)**: 면접의 전체 흐름을 세분화된 상태(`step`)로 관리합니다.
  - `step`: `'ready'`, `'starting'`, `'answering'`, `'submitting'`, `'complete'`, `'error'` 상태를 가집니다.
  - `interviewUuid`: `startInterview` API 호출 시 서버로부터 받는, 전체 면접을 식별하는 고유 ID입니다.
  - `currentQuestion`: 현재 진행 중인 질문 객체입니다.
  - `recordingId`: OpenVidu 녹화 ID입니다.

- **API 연동 (`useMutation`)**: 각 단계별로 API를 명시적으로 호출하여 서버와 통신합니다.
  1.  **`startInterview`**: '면접 시작하기' 버튼 클릭 시 호출됩니다. `interviewSettings`를 전달하고, 서버로부터 `interviewUuid`를 받습니다.
  2.  **`generateQuestions`**: `startInterview` 성공 후, 그리고 매 질문 답변 제출 후 호출됩니다. `interviewUuid`를 기반으로 다음 질문을 받아옵니다. 받아올 질문이 없으면 면접이 종료됩니다.
  3.  **`startRecording` / `stopRecording`**: OpenVidu 녹화를 시작하고 중지합니다.
  4.  **`submitAnswer`**: '다음 질문으로' 버튼 클릭 시, 현재 질문의 `questionUuid`와 `recordingId`를 서버에 제출합니다.

- **WebRTC 연동 (`useOpenVidu.ts`)**:
  - `useOpenVidu` 커스텀 훅을 사용하여 OpenVidu 서버와의 WebRTC 연결을 관리합니다.
  - **`joinSessionWithQuestion(questionUuid)`**: **질문마다 새로운 세션에 참여**합니다. 현재 질문의 `questionUuid`를 OpenVidu의 `sessionId`로 사용하여 연결하고, 사용자의 카메라/마이크를 `publisher`로 설정합니다.
  - `leaveSession()`: 컴포넌트 언마운트 또는 다음 질문으로 넘어갈 때 기존 세션 연결을 종료합니다.

### 2.3. UI 구성 요소

- **Header**: 현재 진행률을 보여주는 `ProgressBar`와 안내 문구가 포함된 헤더.
- **대기 화면 (`step: 'ready'`)**: '면접 시작하기' 버튼이 표시됩니다.
- **로딩 화면 (`step: 'starting'`, `'submitting'`)**: "면접 세션 생성 중...", "답변 제출 중..." 등의 메시지를 표시하여 사용자에게 현재 상태를 알려줍니다.
- **면접 화면 (`step: 'answering'`)**:
  - **좌측 패널**:
    - `UserVideo`: OpenVidu `publisher`를 통해 받은 사용자의 실시간 비디오 화면을 표시합니다.
    - '다음 질문으로' 버튼: 클릭 시 `submitAnswer` 후 `generateQuestions`를 호출하는 `nextQuestionMutation`을 실행합니다.
  - **우측 패널 (`InterviewerPanel`)**:
    - 현재 질문 내용과 남은 답변 시간을 타이머 형태로 보여줍니다.
- **PT 면접 화면 (`PTInterviewLayout.tsx`)**:
  - `interviewType`이 'presentation'일 경우 렌더링되는 전용 레이아웃입니다. (현재 Mock 데이터로 동작)
  - **좌측**: 문제 설명(`ProblemStatement`)과 실시간으로 필기할 수 있는 `Whiteboard`가 배치됩니다.
  - **우측**: 사용자 비디오 화면(`UserVideo`)과 '발표 완료' 버튼이 있습니다.

### 2.4. 면접 완료 (`CompletionScreen.tsx`)

- **기능**: 모든 질문에 대한 답변이 끝나면 `step`이 'complete'로 변경되어 `CompletionScreen` 컴포넌트가 렌더링됩니다.
- **UI**: "면접 완료!" 메시지와 함께 결과 페이지로 이동할 수 있는 버튼을 제공합니다.
- **페이지 이동**: '상세 결과 보기' 버튼 클릭 시, `interviewUuid`를 URL 경로에 포함하여 결과 상세 페이지(`/results/{interviewUuid}`)로 이동합니다.