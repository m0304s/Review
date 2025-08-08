# Frontend Interview 기능 분석

## 1. 핵심 흐름 및 구조

프론트엔드 면접 기능은 크게 3단계로 구성됩니다.

1.  **`InterviewSetup` (면접 설정)**: 사용자가 면접 유형(직무/인성/PT), 지원 회사/직무, 관련 문서(이력서, 포트폴리오, 사전 과제)를 선택하고 설정하는 단계.
2.  **`InterviewGuide` (면접 안내)**: 면접 시작 전, 사용자의 카메라/마이크 장비를 테스트하고 면접 진행 방식을 안내하는 단계.
3.  **`InterviewSession` (면접 진행)**: 실제 AI와 면접을 진행하는 단계. OpenVidu를 통해 영상/음성을 녹화하고, 실시간으로 질문을 확인하며 답변.

## 2. 상태 관리 (Zustand)

-   **`useInterviewSetupStore`**: 면접 설정 단계의 모든 상태를 관리하는 Zustand 스토어.
    -   `currentStep`: 현재 진행 중인 설정 단계 (1~4).
    -   `interviewType`, `company`, `job`: 선택한 면접 유형, 회사, 직무 정보.
    -   `resume`, `portfolio`, `script`: 업로드한 파일(File 객체)과 업로드 후 발급받은 UUID를 관리.
    -   `uploadInterviewFiles`: 파일 업로드를 위한 비동기 액션. `DocumentsAPI.uploadFilesAPI`를 호출하여 파일을 서버에 전송하고, 응답으로 받은 UUID를 스토어에 저장.

## 3. 주요 페이지 및 컴포넌트 로직

### `InterviewSetup`

-   **`InterviewSetupPage.tsx`**: 설정 플로우의 진입점. `InterviewSetup` 컴포넌트를 렌더링하고, 페이지 이탈 시 `useInterviewSetupStore`의 상태를 초기화.
-   **`InterviewSetup.tsx`**: `currentStep` 상태에 따라 `Step1_Type`, `Step2_Details` 등 각 단계별 컴포넌트를 조건부 렌더링하는 컨테이너.
-   **`Step3_Upload.tsx`**: 문서 업로드 UI. `FileInput` 컴포넌트를 통해 파일을 선택하고 스토어에 저장.
-   **`Step4_Confirm.tsx`**: 최종 확인 단계. `uploadInterviewFiles` 액션을 트리거하여 파일들을 서버에 업로드하고, 모든 설정이 완료되면 `handleStartInterview` 함수를 호출하여 `/interview/guide` 페이지로 이동.

### `InterviewGuide`

-   **`InterviewGuideContent.tsx`**:
    -   **면접 정보 수집**: URL 쿼리 파라미터(`type`, `jobName`, `recruitUuid` 등)로부터 면접 설정 정보를 가져옴.
    -   **장비 테스트**: `DeviceTestSection` 컴포넌트를 통해 카메라/마이크 준비 상태(`isReady`)를 전달받음.
    -   **면접 시작 로직 (`handleStartInterview`)**:
        1.  `isReady`가 `true`일 때만 진행.
        2.  백엔드의 `/api/interview/start`를 호출하여 면접 세션 생성을 요청.
        3.  응답으로 받은 `interviewUuid`를 포함한 면접 정보를 `StoredSessionData` 형태로 가공.
        4.  **PT 면접**: `start` 응답에 포함된 PT 문제 정보를 세션 데이터에 저장.
        5.  **직무/인성 면접**: `/api/interview/generateQuestions`를 추가로 호출하여 AI 질문을 받아오고, 세션 데이터에 저장.
        6.  최종 세션 데이터를 `sessionStorage`에 `REVIEW_SESSION_{interviewUuid}` 키로 저장.
        7.  5초 카운트다운 후 `/interview/session` 페이지로 이동.
-   **`DeviceTestSection.tsx`**:
    -   `useEffect` 내에서 `navigator.mediaDevices.getUserMedia`를 호출하여 카메라와 마이크 권한을 요청하고 스트림을 가져옴.
    -   **카메라**: `<video>` 태그에 스트림을 연결하여 사용자에게 보여줌.
    -   **마이크**: `AudioContext`와 `AnalyserNode`를 사용하여 마이크 음량을 시각화(`canvas`)하여 보여줌.
    -   성공/실패 여부에 따라 `onReadyChange` 콜백을 호출하여 부모 컴포넌트에 상태를 알림.

### `InterviewSession`

-   **`InterviewSessionPage.tsx`**: 실제 면접이 진행되는 페이지. `InterviewSession` 컴포넌트를 렌더링.
-   **`InterviewSession.tsx`**:
    -   `sessionStorage`에서 `storeKey`를 이용해 면접 데이터를 불러옴.
    -   `useOpenVidu` 훅을 사용하여 OpenVidu 세션에 연결.
    -   현재 질문, 답변 상태 등 면접 진행 상태를 관리.
    -   `UserVideo` (사용자 영상), `ProblemStatement` (문제 제시), `ProgressBar` (진행도) 등 UI 컴포넌트들을 조합하여 면접 화면을 구성.
-   **`useOpenVidu.ts` (Custom Hook)**:
    -   OpenVidu 연동의 핵심 로직을 캡슐화.
    -   `joinSession`:
        1.  `OpenVidu.initSession()`으로 세션을 초기화.
        2.  백엔드 API(`createSession`, `createToken`)를 호출하여 OpenVidu 연결에 필요한 토큰을 발급받음.
        3.  `session.connect(token, ...)`으로 세션에 연결.
        4.  `OV.initPublisherAsync()`로 `Publisher` (송출자)를 생성.
        5.  `session.publish(publisher)`로 영상/음성 송출을 시작.
    -   `leaveSession`: `session.disconnect()`를 호출하여 세션 연결을 해제하고 관련 상태를 모두 초기화.
    -   `streamCreated`, `streamDestroyed` 이벤트를 리스닝하여 `subscribers` 상태를 관리.

## 4. API 통신

-   **`@/shared/api/client.ts`**: `axios` 인스턴스를 생성하고 기본 URL, `withCredentials` 등 공통 설정을 적용한 `apiClient`.
-   **`@/shared/api/documents.ts`**: `uploadFilesAPI` 함수가 정의되어 있으며, `multipart/form-data` 형식으로 파일들을 서버에 전송.
-   **`@/pages/InterviewSession/api/interview.ts`**: OpenVidu 세션 및 토큰 생성을 위한 API 호출 함수(`createSession`, `createToken`)가 정의됨.
-   대부분의 API 호출은 컴포넌트 내(e.g., `InterviewGuideContent.tsx`)에서 `apiClient`를 직접 사용하여 이루어짐.

## 5. 데이터 흐름 요약

1.  **설정 (`Setup`)**: `useInterviewSetupStore`에 모든 설정값 저장 → 마지막 단계에서 `uploadInterviewFiles`로 파일 UUID 획득.
2.  **가이드 (`Guide`)**: 설정 페이지에서 URL 쿼리 파라미터로 설정값 전달 → `handleStartInterview`에서 API 호출 후 모든 면접 정보를 `sessionStorage`에 저장.
3.  **세션 (`Session`)**: `sessionStorage`에서 면접 정보 로드 → `useOpenVidu` 훅을 통해 OpenVidu 세션 연결 및 영상 통화 시작.
