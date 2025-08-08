# Interview & OpenVidu 기능 분석

## 1. 핵심 도메인 및 흐름

- **Interview (면접)**: 면접 전체의 흐름을 관리. (면접 생성, 질문 생성, 이력 조회 등)
- **AnswerAttempt (답변 시도)**: 각 질문에 대한 사용자의 답변 시도를 관리. (답변 시도 생성, 상태 관리)
- **OpenVidu (녹화)**: OpenVidu 서버를 이용해 사용자의 답변을 녹화. (녹화 시작/중지)
- **Kafka & AI**: 녹화 완료 후 Kafka를 통해 AI 서버로 분석 요청을 보내고, 결과를 받아 피드백을 생성.

### 전체적인 흐름

1.  **면접 생성 (`/api/interview/start`)**: 사용자가 면접 종류(일반/PT)와 관련 서류(이력서 등)를 선택하여 면접 세션을 시작.
2.  **질문 생성 (`/api/interview/generateQuestions`)**: 생성된 면접 정보를 바탕으로 AI(GMS)에게 질문 생성을 요청.
3.  **답변 시도 및 녹화 시작 (`/api/recordings/start`)**:
    -   사용자가 특정 질문에 답변을 시작하면, 해당 질문에 대한 `AnswerAttempt` 생성.
    -   동시에 OpenVidu 서버에 녹화 시작을 요청.
4.  **녹화 중지 (`/api/recordings/stop`)**: 사용자가 답변을 마치면 녹화 중지를 요청.
5.  **OpenVidu Webhook (`/openvidu-webhook`)**:
    -   OpenVidu 서버에서 녹화 파일 처리가 완료되면, 백엔드 서버의 Webhook 엔드포인트로 알림을 보냄.
    -   백엔드 서버는 Webhook을 통해 녹화 파일 URL을 받고, 해당 `AnswerAttempt`의 상태를 `PROCESSING`으로 변경.
    -   Kafka를 통해 AI 서버로 영상 분석(`video_expressions_by_path`)을 요청.
6.  **AI 분석 및 피드백**: (Kafka Consumer 및 관련 서비스에서 처리)
    -   AI 서버는 영상 분석 후 결과를 다시 Kafka 토픽으로 전송.
    -   백엔드 서버는 분석 결과를 수신하여 `Feedback` 엔티티에 저장하고, `AnswerAttempt`와 연결.
7.  **면접 이력 조회 (`/api/interview/history`)**: 사용자는 자신의 면접 이력 목록과 상세 내용을 조회.

## 2. 주요 API 엔드포인트

### Interview

-   `POST /api/interview/start`: 새로운 면접 세션을 시작.
    -   Request: `InterviewCreateRequestDto` (면접 타입, 이력서/포트폴리오 UUID 등)
    -   Response: `InterviewStartResponseDto` (생성된 면접 UUID, 질문 UUID 등)
-   `POST /api/interview/generateQuestions`: AI를 통해 면접 질문을 생성.
    -   Request: `RequestQuestionDto` (면접 UUID)
    -   Response: `InterviewQuestionResponseDto` (생성된 질문 목록)
-   `GET /api/interview/competency/retry/{questionUuid}`: 역량 질문 재시도.
-   `GET /api/interview/pt/retry/{interviewUuid}`: PT 면접 재시도.

### Interview History

-   `GET /api/interview/history`: 사용자의 전체 면접 이력 목록을 조회.
-   `GET /api/interview/history/{interviewUuid}`: 특정 면접의 상세 내용을 조회.
-   `DELETE /api/interview/history/{interviewUuid}`: 특정 면접 이력을 삭제.

### Answer Attempt

-   `POST /api/questions/{questionUuid}/attempts`: 특정 질문에 대한 답변 시도를 생성.
    -   Response: `AttemptResponseDto` (생성된 답변 시도 세션 ID)

### Recording (OpenVidu)

-   `POST /api/recordings/start`: 답변 시도 생성 및 녹화 시작.
    -   Request: `StartRecordingRequest` (면접 ID)
    -   Response: `StartRecordingResponseDto` (세션 ID, 녹화 ID)
-   `POST /api/recordings/stop`: 녹화 중지.
    -   Request: `StopRecordingRequest` (녹화 ID)

### Webhook

-   `POST /openvidu-webhook`: OpenVidu 서버로부터 녹화 완료 등 이벤트 알림을 수신.

## 3. 핵심 로직 분석

### `InterviewService`

-   `createInterview`:
    -   `InterviewSet`과 `Interview` 엔티티를 생성하여 면접의 기본 정보를 저장.
    -   면접 타입(`PT` 또는 `COMPETENCY`)에 따라 분기.
    -   PT 면접의 경우, GMS 서비스를 호출하여 PT 문제(`title`, `situation`)를 생성하고 `PTInterview` 엔티티에 저장.
-   `generateQuestions`:
    -   GMS 서비스를 호출하여 일반/역량 질문 또는 PT 면접의 후속 질문을 생성.
    -   생성된 질문(`Question`)과 꼬리 질문(`FollowUp`)들을 DB에 저장.

### `RecordingService`

-   `createAttemptAndStartRecording`:
    -   `AnswerAttemptService`를 호출하여 답변 시도(`AnswerAttempt` 또는 `PTAnswerAttempt`)를 먼저 생성.
    -   생성된 답변 시도의 UUID를 OpenVidu 세션 ID로 사용하여 녹화를 시작.
-   `startOpenViduRecording` / `stopRecording`:
    -   `RestTemplate`을 사용하여 OpenVidu 서버의 REST API (`/openvidu/api/recordings/start`, `/openvidu/api/recordings/stop`)를 직접 호출.

### `OpenviduWebhookService`

-   `processRecordingReadyEvent`:
    -   OpenVidu로부터 `recordingStatusChanged` 이벤트(상태: `ready`)를 수신하면 동작.
    -   Webhook 페이로드에 포함된 `recordingId`를 파싱하여 `sessionId`와 `attemptNumber`를 추출.
    -   해당 `AnswerAttempt` 또는 `PTAnswerAttempt`를 찾아 상태를 `PROCESSING`으로 변경하고, 녹화 파일 URL을 저장.
    -   `KafkaProducerService`를 호출하여 AI 서버로 영상 분석을 요청하는 메시지를 전송.

### `VideoAnalysisService`

-   `requestAnalysis`:
    -   `@Async`로 동작하며, FastAPI 서버의 `/analyze/video_expressions_by_path` 엔드포인트로 비동기 HTTP POST 요청을 보냄.
    -   요청 본문에는 분석할 비디오 파일의 서버 내 절대 경로(`video_path`)를 포함.
    -   (현재는 실제 요청 로직이 주석 처리되어 있음)

## 4. 데이터베이스 모델 (주요 Entity)

-   `Interview`: 하나의 면접 세션 정보. (`user`, `interviewSet`, `interviewType` 등)
-   `InterviewSet`: 면접에 사용된 문서(이력서, 포트폴리오 등)와 채용 공고의 묶음.
-   `Question`: 생성된 각 질문의 정보. (질문 내용, 의도, 추천 답변 등). 꼬리 질문의 경우 `parent` 필드를 통해 원본 질문과 연결.
-   `PTInterview`: PT 면접의 고유 정보 (주제, 상황). `Interview`와 1:1 관계.
-   `AnswerAttempt`: 일반/역량 질문에 대한 각 답변 시도 정보. (`question`, `attemptNumber`, `status`, `videoPath`)
-   `PTAnswerAttempt`: PT 면접에 대한 각 답변 시도 정보. (`ptInterview`, `attemptNumber`, `status`, `videoPath`)
-   `Feedback`: AI 서버로부터 받은 분석 결과. (`expression`, `transcript`, `segment` 등). `AnswerAttempt` 또는 `PTAnswerAttempt`와 1:1 관계.
