# Re:View AI 면접 서비스 ERD

이 문서는 `ai 면접.sql` 파일의 스키마를 기반으로 Re:View 서비스의 데이터베이스 구조를 설명합니다.

## 1. 핵심 엔티티 요약

-   **사용자 (Users & Auth):** 서비스의 주체. 일반 로그인(`LOCAL`), 소셜 로그인(`SOCIAL`), 이메일 인증(`EMAIL_VERIFICATION`) 정보를 통해 관리됩니다.
-   **기업 및 채용 (Enterprise & Recruit):** 면접이 진행될 기업과 특정 채용 공고 정보를 관리합니다.
-   **사용자 서류 (Documents):** 사용자가 업로드하는 이력서(`RESUME`), 포트폴리오(`PORTFOLIO`), 사전 스크립트(`SCRIPT_FILE`)를 관리합니다.
-   **면접 세트 (Interview Sets):** 특정 `채용`에 지원하기 위해 사용자가 제출하는 `이력서`, `포트폴리오` 등의 서류 묶음입니다.
-   **면접 (Interviews):** `면접 세트`를 기반으로 생성되는 실제 면접 세션. 인성/직무/PT 등 유형(`interview_type`)을 가집니다.
-   **질문 및 답변 (Questions & Answers):** 하나의 `면접`에 속한 여러 `질문`과, 각 질문에 대한 사용자의 답변 시도(`ANSWER_ATTEMPTS`) 내역을 관리합니다.
-   **피드백 (Feedback):** 각 `질문`에 대한 AI 분석 결과를 저장합니다.

---

## 2. 테이블 상세 설명

### 사용자 관련 테이블

-   **`USERS`**
    -   `user_uuid` (PK): 사용자 고유 ID
    -   `username`: 사용자 이름
    -   `email`: 사용자 이메일
    -   `created_at`, `updated_at`: 생성/수정 일시
-   **`LOCAL`**
    -   `local_uuid` (PK): 로컬 계정 고유 ID
    -   `id`: 로그인 ID
    -   `password`: 암호화된 비밀번호
    -   `user_uuid` (FK): `USERS` 테이블 참조
-   **`SOCIAL`**
    -   `social_uuid` (PK): 소셜 계정 고유 ID
    -   `provider`: 소셜 로그인 제공자 (예: 'GOOGLE')
    -   `user_uuid` (FK): `USERS` 테이블 참조
-   **`EMAIL_VERIFICATION`**
    -   `verification_uuid` (PK): 인증 고유 ID
    -   `email`: 인증할 이메일
    -   `code`: 인증 코드
    -   `is_verified`: 인증 완료 여부
    -   `expires_at`, `created_at`: 만료/생성 일시

### 기업 및 채용 관련 테이블

-   **`ENTERPRISE`**
    -   `enterprise_uuid` (PK): 기업 고유 ID
    -   `enterprise_name`: 기업명
    -   `business_report`: 사업 보고서 (TEXT)
    -   `stock_code`: 주식 코드
-   **`RECRUIT`**
    -   `recruit_uuid` (PK): 채용 공고 고유 ID
    -   `category_main`, `category_sub`: 직무 대분류/소분류
    -   `position`: 포지션 (예: 프론트엔드 개발자)
    -   `task`: 주요 업무
    -   `enterprise_uuid` (FK): `ENTERPRISE` 테이블 참조

### 면접 진행 관련 테이블

-   **`INTERVIEW_SETS`** (면접에 사용될 서류 묶음)
    -   `interview_sets_uuid` (PK): 면접 세트 고유 ID
    -   `resume_uuid` (FK): `RESUME` 참조
    -   `recruit_uuid` (FK): `RECRUIT` 참조
    -   `portfolio_uuid` (FK, NULL): `PORTFOLIO` 참조
    -   `script_file_uuid` (FK, NULL): `SCRIPT_FILE` 참조
-   **`INTERVIEWS`** (실제 면접 세션)
    -   `interview_uuid` (PK): 면접 고유 ID
    -   `interview_sets_uuid` (FK): `INTERVIEW_SETS` 참조
    -   `interview_type`: 면접 유형 (인성, 직무, PT)
    -   `created_at`, `finished_at`: 시작/종료 일시
-   **`PT_INTERVIEWS`** (PT 면접 상세 정보)
    -   `pt_uuid` (PK): PT 면접 고유 ID
    -   `title`: 발표 주제
    -   `situation`: 문제 상황
    -   `whiteboard`: 화이트보드 내용 (TEXT)
    -   `interview_uuid` (FK): `INTERVIEWS` 참조
-   **`QUESTIONS`**
    -   `question_uuid` (PK): 질문 고유 ID
    -   `parent_uuid` (FK, NULL): 꼬리 질문의 경우 부모 질문 참조
    -   `question_number`: 질문 순서
    -   `question`: 질문 내용
    -   `purpose`: 질문 의도
    -   `suggested_answer`: 추천 답변
    -   `user_uuid` (FK): `USERS` 참조
    -   `interview_uuid` (FK): `INTERVIEWS` 참조
-   **`ANSWER_ATTEMPTS`** (답변 시도)
    -   `answer_attempt_uuid` (PK): 답변 시도 고유 ID
    -   `question_uuid` (FK): `QUESTIONS` 참조
    -   `attempt_number`: 시도 횟수 (기본값 1)
    -   `video_url`: 답변 영상 URL
    -   `elapsed_time`: 답변 소요 시간
-   **`feedback`**
    -   `feedback_uuid` (PK): 피드백 고유 ID
    -   `question_uuid` (FK): `QUESTIONS` 참조

### 사용자 서류 관련 테이블

-   **`RESUME`**
    -   `resume_uuid` (PK): 이력서 고유 ID
    -   ... (기업명, 포지션, 파일명, URL, 업로드 일시)
    -   `user_uuid` (FK): `USERS` 참조
-   **`PORTFOLIO`**
    -   `portfolio_uuid` (PK): 포트폴리오 고유 ID
    -   ... (기업명, 포지션, 파일명, URL, 업로드 일시)
    -   `user_uuid` (FK): `USERS` 참조
-   **`SCRIPT_FILE`**
    -   `script_file_uuid` (PK): 스크립트 파일 고유 ID
    -   ... (기업명, 포지션, URL, 업로드 일시)
    -   `user_uuid` (FK): `USERS` 참조
