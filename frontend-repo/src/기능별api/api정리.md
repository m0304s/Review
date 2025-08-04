# API 명세서 요약

이 문서는 프로젝트에서 사용되는 주요 API 엔드포인트와 그 명세를 요약합니다.

## 1. 마이페이지 관련 API

### 1.1. 마이페이지 조회
- **메서드**: `GET`
- **엔드포인트**: `/user/mypage`
- **설명**: 사용자 프로필, 면접 요약 통계, 파일 목록을 조회합니다.
- **응답 데이터 (`result` 객체 내부)**:
  - `profile`: `id`, `email`, `username`, `loginType`
  - `summary`: `completedInterviewCount`, `totalPracticeSeconds`
  - `file[]`: `fileUuid`, `fileType`, `company`, `job`, `fileUrl`, `uploadedAt`

### 1.2. 비밀번호 수정
- **메서드**: `PUT`
- **엔드포인트**: `/user/mypage`
- **요청 바디**: `currentPassword`, `newPassword`

### 1.3. 회원 탈퇴
- **메서드**: `DELETE`
- **엔드포인트**: `user/mypage`
- **요청 바디**: `password`

## 2. 파일 관리 API

### 2.1. 파일 업로드
- **메서드**: `POST`
- **엔드포인트**: `/files`
- **Content-Type**: `multipart/form-data`
- **요청 파라미터**: `file[]` (업로드할 파일), `enterpriseName`, `position`, `fileType[]`
- **응답 데이터 (`result[]` 배열 내부)**:
  - `fileUuid`, `fileUrl`, `uploadedAt`, `fileType`

### 2.2. 파일 목록 조회
- **메서드**: `GET`
- **엔드포인트**: `/files`
- **설명**: 사용자가 업로드한 파일 목록을 조회합니다.
- **응답 데이터 (`result[]` 배열 내부)**:
  - `fileUuid`, `fileType`, `company`, `job`, `fileUrl`, `uploadedAt`

### 2.3. 파일 삭제
- **메서드**: `DELETE`
- **엔드포인트**: `/files/{fileUuid}`
- **요청 바디**: `fileUuid`
- **응답 데이터 (`result` 객체 내부)**:
  - `fileUuid`, `deletedAt`

### 2.4. 파일 미리보기
- **메서드**: `GET`
- **엔드포인트**: 
  - 지원서: `/resumes/{fileUuid}`
  - 포트폴리오: `/portfolios/{fileUuid}`
  - 답변 스크립트: `/scripts/{fileUuid}`
- **설명**: 특정 파일의 미리보기 URL을 생성합니다.
- **응답 데이터 (`result` 객체 내부)**:
  - `resumeUrl` 또는 `portfolioUrl` 또는 `scriptUrl`

## 3. 유저 및 인증 관련 API

### 3.1. 로그인
- **메서드**: `POST`
- **엔드포인트**: `/auth/login`
- **요청 바디**: `id`, `password`
- **응답 데이터 (`result` 객체 내부)**:
  - `accessToken`, `refreshToken`, `tokenType`
  - `userInfo`: `id`, `username`
  - `loginType`

### 3.2. 소셜 로그인
- **메서드**: `GET` (OAuth 리다이렉트)
- **엔드포인트**: `/oauth2/authorization/google`
- **설명**: 소셜 인증 후 리다이렉트 URL의 쿼리 파라미터로 `accessToken`, `refreshToken` 반환

### 3.3. 로그아웃
- **메서드**: `POST`
- **엔드포인트**: `/auth/logout`
- **헤더**: `Authorization: Bearer {JWT_ACCESS_TOKEN}`
- **응답**: `status: 200`, `message`, `result: null`

### 3.4. 회원가입 이메일 인증 요청
- **메서드**: `POST`
- **엔드포인트**: `/user/signup/verify`
- **요청 바디**: `email`
- **응답 데이터 (`result` 객체 내부)**:
  - `email`, `sentAt`

### 3.5. 회원가입 이메일 인증 코드 검증
- **메서드**: `POST`
- **엔드포인트**: `/user/signup/code`
- **요청 바디**: `email`, `code`
- **응답 데이터 (`result` 객체 내부)**:
  - `email`, `isVerified` (boolean)

### 3.6. 회원 가입
- **메서드**: `POST`
- **엔드포인트**: `/user/signup`
- **요청 바디**: `id`, `password`, `email`, `username`, `loginType`
- **응답**: `status: 200`, `message`, `result: null`

### 3.7. 비밀번호 찾기 이메일 인증 요청
- **메서드**: `POST`
- **엔드포인트**: `/auth/password/verify`
- **요청 바디**: `email`
- **응답 데이터 (`result` 객체 내부)**:
  - `email`, `sentAt`

### 3.8. 비밀번호 찾기 인증 코드 검증
- **메서드**: `POST`
- **엔드포인트**: `/auth/password/code`
- **요청 바디**: `email`, `code`
- **응답 데이터 (`result` 객체 내부)**:
  - `email`, `isVerified` (boolean)

### 3.9. 비밀번호 재설정 완료
- **메서드**: `POST`
- **엔드포인트**: `/auth/password/reset`
- **헤더**: `Authorization: Bearer {token_from_verify_API_response}`
- **요청 바디**: `email`, `newPassword`, `confirmPassword`
- **응답**: `status: 200`, `message`, `result: null`

### 3.10. 아이디 중복 검사
- **메서드**: `GET`
- **엔드포인트**: `/user/signup/checkId`
- **요청 파라미터**: `id` (쿼리 파라미터)
- **응답 데이터 (`result` 객체 내부)**:
  - `isDuplicated` (boolean)

### 3.11. Access Token 재발급
- **메서드**: `POST`
- **엔드포인트**: `/api/auth/refresh`
- **요청 바디**: `refreshToken`
- **응답 데이터 (`result` 객체 내부)**:
  - `accessToken`

## 4. 기업 및 직무 관련 API

### 4.1. 기업 조회
- **메서드**: `GET`
- **엔드포인트**: `/company`
- **설명**: 등록된 기업 목록을 조회합니다.
- **응답 데이터 (`result[]` 배열 내부)**:
  - `enterpriseUuid`, `enterpriseName`

### 4.2. 직무 조회
- **메서드**: `GET`
- **엔드포인트**: `/company/job/{enterpriseUuid}`
- **설명**: 특정 기업에 해당하는 직무 목록을 조회합니다.
- **요청 파라미터**: `enterpriseUuid` (PATH)
- **응답 데이터 (`result[]` 배열 내부)**:
  - `recruitUuid`, `position`

## 공통 응답 형식
- 모든 API 응답은 `status` (STRING), `message` (STRING), `result` (데이터 또는 `null`) 필드를 포함합니다.
- 실패 응답은 `status` (예: 400, 401, 403, 404, 500), `message`, `result: null`을 가집니다.
