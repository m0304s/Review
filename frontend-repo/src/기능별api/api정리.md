# API 정리

이 문서에는 프론트엔드 개발 과정에서 사용되거나 수정된 주요 API의 명세를 정리합니다.

---

## 1. 사용자 및 문서 관련 API

### 1.1. `GET /api/user/mypage`

- **설명**: 현재 로그인된 사용자의 정보(프로필, 통계)와 함께, 이전에 업로드했던 모든 문서(이력서, 포트폴리오, 스크립트)의 목록을 조회합니다.
- **주요 사용처**: 
  - `src/pages/Profile/api/profile.ts`의 `getMyPageDataAPI`
  - `src/shared/api/documents.ts`의 `getUserDocumentsAPI` (면접 설정 시 기존 문서 목록을 불러오는 데 사용)
- **주요 응답 데이터**:
  - `result.profile`: 사용자 프로필 정보
  - `result.summary`: 면접 통계
  - `result.file`: 업로드된 파일 객체의 배열 (`UserFile[]`)

### 1.2. `POST /api/files`

- **설명**: 새로운 문서를 서버에 업로드합니다. FormData 형식으로 파일과 함께 기업명, 직무, 파일 타입을 전송합니다.
- **주요 사용처**: `src/shared/api/documents.ts`의 `uploadFilesAPI`
- **주요 요청 데이터**:
  - `enterpriseName` (string)
  - `position` (string)
  - `file` (File[])
  - `fileType` ('resume' | 'portfolio' | 'script')[]
- **주요 응답 데이터**: 업로드 성공 시, 업로드된 각 파일의 정보(`fileUuid`, `fileUrl` 등)를 배열로 반환합니다.

### 1.3. `GET /files/{fileType}/{fileUuid}`

- **설명**: 지정된 파일의 미리보기용 임시 URL을 생성하여 반환합니다.
- **주요 사용처**: 문서 목록에서 파일명을 클릭하여 내용을 확인할 때 사용됩니다.
- **요청 방식**:
  - `fileType`에는 `resume`, `portfolio`, `script`가 올 수 있습니다.
  - 예: `GET /files/resume/a1b2c3d4-...`
- **주요 응답 데이터**:
  - `result.resumeUrl` 또는 `result.portfolioUrl` 또는 `result.scriptUrl`

---

## 2. 면접 설정 관련 API

### 2.1. `GET /api/company`

- **설명**: 면접 설정 2단계에서 선택할 모든 기업의 목록을 조회합니다.
- **주요 사용처**: `src/shared/api/recruitment.ts`의 `getCompaniesAPI`
- **주요 응답 데이터**:
  - `result`: 기업 정보 객체의 배열 (`{ enterpriseUuid, enterpriseName }[]`)

### 2.2. `GET /api/company/job/{enterpriseUuid}`

- **설명**: 특정 기업(`enterpriseUuid`)에 해당하는 모든 직무(채용 공고) 목록을 조회합니다.
- **주요 사용처**: `src/shared/api/recruitment.ts`의 `getJobsAPI`
- **요청 방식**: `enterpriseUuid`를 URL 경로(Path)에 포함하여 GET 요청을 보냅니다.
- **주요 응답 데이터**:
  - `result`: 직무 정보 객체의 배열 (`{ recruitUuid, position }[]`)
- **특이사항**:
  - 개발 과정에서 파라미터 전달 방식(`PATH` vs `Query`) 혼동으로 인한 `Network Error`가 있었으나, 경로 파라미터 방식으로 수정하여 해결했습니다.

---

## 3. 면접 진행 관련 API

### 3.1. `POST /api/interview/start`

- **설명**: 설정된 정보를 바탕으로 실제 면접을 시작합니다.
- **주요 사용처**: `src/pages/InterviewSetup/components/Step4_Confirm.tsx`에서 면접 시작 시 호출
- **주요 요청 데이터**:
  - `recruitUuid`, `interviewType`, `resumeUuid` (선택), `portfolioUuid` (선택), `scriptFileUuid` (선택)
- **주요 응답 데이터**:
  - `result`: `interviewUuid`와 첫 질문 정보(`questionUuid`, `title` 등)를 포함한 객체

### 3.2. `POST /api/interview/generateQuestions`

- **설명**: 현재 진행 중인 면접(`interviewUuid`)에 대한 추가 질문들을 백그라운드에서 생성하도록 요청합니다.
- **주요 사용처**: 첫 질문에 대한 답변이 시작될 때 호출될 수 있습니다.

### 3.3. `GET /api/interview/{interviewType}/retry/{uuid}`

- **설명**: 특정 질문(`questionUuid`) 또는 PT 면접(`interviewUuid`)에 대해 재시도 기회를 얻고, 새로운 질문 목록을 받아옵니다.
- **요청 방식**:
  - `interviewType`에는 `competency` 또는 `pt`가 올 수 있습니다.
  - `uuid`에는 `questionUuid` 또는 `interviewUuid`가 전달됩니다.
- **주요 응답 데이터**:
  - `result`: 재시도를 위한 새로운 질문 세트

### 3.4. OpenVidu 및 녹화 연동 API

- **설명**: 화상 면접 세션 생성, 토큰 발급, 녹화 시작/중지를 관리합니다.
- **주요 엔드포인트**:
  - `/openvidu-webhook`: OpenVidu 서버로부터 웹훅 이벤트를 수신합니다.
  - `POST /api/recordings/start`: 세션 녹화를 시작합니다.
  - `POST /api/recordings/stop`: 세션 녹화를 중지합니다.
- **특이사항**:
  - OpenVidu 세션 생성 시 `409 Conflict` 오류는 이미 세션이 존재함을 의미하므로, 에러 대신 기존 세션 ID를 사용하도록 처리하여 안정성을 높였습니다.

---

## 4. 면접 결과 API

### 4.1. `GET /api/interview/history`

- **설명**: 사용자가 완료한 모든 면접의 이력 목록을 조회합니다.
- **주요 사용처**: `src/shared/api/results.ts`의 `getResultsAPI` (면접 결과 목록 페이지)
- **주요 응답 데이터**:
  - `result.totalCount` (number): 총 면접 수
  - `result.interviews` (InterviewResultResponse[]): 면접 이력 객체의 배열

### 4.2. `GET /api/interview/history/{interviewType}/{interviewUuid}`

- **설명**: 특정 면접의 상세 결과(질문, 답변 영상, AI 피드백, 점수 등)를 조회합니다.
- **주요 사용처**: 면접 결과 목록에서 특정 항목을 클릭했을 때 호출됩니다.
- **요청 방식**:
  - `interviewType`에는 `competency` (인성/직무) 또는 `pt`가 올 수 있습니다.
- **주요 응답 데이터**:
  - **(공통)**: `enterpriseName`, `position`, `createdAt` 등 기본 정보
  - **(질문별)**: `question`, `videoURL`, `purpose`(출제 의도), `suggestedAnswer`(모범 답안), `feedback`, `improvementSuggestions`, `transcript`(음성인식 텍스트), `segments`(문장별 분석) 등
  - **(PT만)**: `title`, `situation`(PT 주제), `whiteboard`(화이트보드 이미지)
- **특이사항**:
  - `react-query` 사용 초기, API 함수의 반환 값 처리 문제로 `undefined` 오류가 있었으나, `response.result`를 명확히 반환하도록 수정하여 해결했습니다.