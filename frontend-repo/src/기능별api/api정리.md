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

## 2. 면접 결과 API

### 2.1. `GET /api/interview/history`

- **설명**: 사용자가 완료한 모든 면접의 이력 목록을 조회합니다.
- **주요 사용처**: `src/shared/api/results.ts`의 `getResultsAPI` (면접 결과 목록 페이지에서 사용)
- **주요 응답 데이터**:
  - `result.totalCount` (number): 총 면접 수
  - `result.interviews` (InterviewResultResponse[]): 면접 이력 객체의 배열
- **특이사항**:
  - 최초 구현 시, `react-query`에서 `undefined`를 반환하는 오류가 있었습니다.
  - 원인은 API 호출 함수의 반환 값 처리 문제였으며, `response.result.interviews`를 올바르게 반환하도록 수정하여 해결했습니다.