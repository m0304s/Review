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
  - 개발 과정에서 `Network Error`가 지속적으로 발생했습니다.
  - 원인은 API 명세의 파라미터 전달 방식을(`PATH` vs `Query` vs `Body`) 프론트엔드에서 정확히 해석하지 못했기 때문입니다.
  - 최종적으로 `enterpriseUuid`를 경로 파라미터로 전달하는 방식으로 수정하여 해결했습니다.

---

## 3. 면접 진행 관련 API

### 3.1. `POST /api/interview/start`

- **설명**: 설정된 정보를 바탕으로 실제 면접을 시작합니다.
- **주요 사용처**: `src/pages/InterviewSession/api/interview.ts`의 `startInterview`
- **주요 요청 데이터**:
  - `recruitUuid`, `interviewType` 등
- **주요 응답 데이터**:
  - `result`: `interviewUuid`와 첫 질문 정보(`questionUuid`, `title` 등)를 포함한 객체

### 3.2. OpenVidu 연동 API (`createSession`, `createToken`)

- **설명**: OpenVidu 서버와 직접 통신하여 화상 면접을 위한 세션을 생성하고, 해당 세션에 참여할 수 있는 토큰을 발급받습니다.
- **주요 사용처**: `src/pages/InterviewSession/api/interview.ts`
- **특이사항**:
  - 세션 ID가 중복될 경우 `409 Conflict` 오류가 발생했습니다.
  - `createSession` 함수에서 409 오류를 에러로 처리하지 않고, 기존 세션 ID를 반환하도록 수정하여 해결했습니다.
  - `session.connect()`와 `initPublisherAsync()`의 비동기 호출 순서 문제로 `connectionId` 관련 오류가 발생했으나, `await`를 사용하여 호출 순서를 명확히 제어하여 해결했습니다.

---

## 4. 면접 결과 API

### 4.1. `GET /api/interview/history`

- **설명**: 사용자가 완료한 모든 면접의 이력 목록을 조회합니다.
- **주요 사용처**: `src/shared/api/results.ts`의 `getResultsAPI` (면접 결과 목록 페이지에서 사용)
- **주요 응답 데이터**:
  - `result.totalCount` (number): 총 면접 수
  - `result.interviews` (InterviewResultResponse[]): 면접 이력 객체의 배열
- **특이사항**:
  - 최초 구현 시, `react-query`에서 `undefined`를 반환하는 오류가 있었습니다.
  - 원인은 API 호출 함수의 반환 값 처리 문제였으며, `response.result.interviews`를 올바르게 반환하도록 수정하여 해결했습니다.
