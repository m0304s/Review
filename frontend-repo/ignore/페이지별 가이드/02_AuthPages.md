# 페이지 가이드: 02. 인증 페이지 (Auth Pages)

## 1. 개요

인증 페이지는 사용자의 회원가입, 로그인, 비밀번호 찾기 등 계정 관련 기능을 총괄합니다. 사용자의 인증 상태를 안전하게 관리하고, 서비스의 핵심 기능에 접근할 수 있는 권한을 부여하는 중요한 파트입니다.

-   **파일 경로**:
    -   `src/pages/auth/LoginPage.tsx`
    -   `src/pages/auth/RegisterPage.tsx`
    -   `src/pages/auth/ForgotPasswordPage.tsx`
-   **URL 경로**: `/auth/login`, `/auth/register`, `/auth/forgot-password`

## 2. 주요 기능

-   **로그인**: 이메일/비밀번호를 이용한 기본 로그인 및 소셜 로그인(Google, Kakao 등)
-   **회원가입**: 3단계(약관 동의 → 정보 입력 → 완료)에 걸친 사용자 계정 생성
-   **비밀번호 찾기**: 이메일 인증을 통한 비밀번호 재설정

## 3. 기술적 구현 상세

### 가. 상태 관리

인증 관련 상태는 **클라이언트 상태**와 **서버 상태**를 명확히 분리하여 관리합니다.

-   **클라이언트 상태 (Zustand)**:
    -   `useAuthStore`: 사용자의 로그인 여부(`isLoggedIn`), 유저 정보(`user`), JWT 토큰(`token`)을 전역으로 관리합니다. `persist` 미들웨어를 사용하여 `localStorage`에 상태를 저장함으로써, 브라우저를 새로고침해도 로그인 상태가 유지됩니다.
    -   `useRegisterStore`: 회원가입 시 여러 단계에 걸쳐 입력되는 폼 데이터를 임시로 관리합니다.
    -   `useForgotPasswordStore`: 비밀번호 찾기 과정의 현재 단계와 이메일 정보를 관리합니다.

-   **서버 상태 (TanStack Query)**:
    -   `useMutation`: 로그인, 회원가입, 비밀번호 재설정 등 서버 데이터를 변경하는 모든 API 요청에 사용됩니다.
    -   `onSuccess` 콜백을 적극적으로 활용하여, API 요청 성공 시 `useAuthStore`의 `login` 액션을 호출하는 등 클라이언트 상태와 서버 상태를 동기화하는 패턴을 사용합니다.

### 나. 주요 컴포넌트

-   `AuthLayout.tsx`: 인증 관련 페이지들에서 공통으로 사용되는 UI 셸(Shell)입니다. 일관된 배경과 중앙 정렬 레이아웃을 제공합니다.
-   `LoginForm.tsx`: 로그인 폼 UI와 `loginAPI` 호출 로직을 캡슐화한 컴포넌트입니다.
-   `RegisterStep1.tsx`, `RegisterStep2.tsx`, `RegisterStep3.tsx`: 단계별 회원가입 UI와 유효성 검사 로직을 담당합니다.
-   `ForgotPasswordStep1.tsx`, `ForgotPasswordStep2.tsx`: 단계별 비밀번호 찾기 UI와 로직을 담당합니다.
-   `SocialLoginButtons.tsx`: 소셜 로그인 버튼 UI를 제공하는 공통 컴포넌트입니다.

### 다. 데이터 흐름 (로그인 예시)

1.  **`LoginPage.tsx`**: `LoginForm` 컴포넌트를 렌더링합니다.
2.  **`LoginForm.tsx`**: 사용자가 이메일과 비밀번호를 입력하고 '로그인' 버튼을 클릭합니다.
3.  **`useMutation`**: `loginAPI`를 `mutationFn`으로 하는 `useMutation`의 `mutate` 함수가 사용자 입력값과 함께 호출됩니다.
4.  **`api/auth.ts`**: `loginAPI` 함수가 `axios` 클라이언트를 통해 서버에 `POST /auth/login` 요청을 보냅니다.
5.  **서버 응답**: 서버는 인증 성공 시 사용자 정보와 JWT 토큰을 응답으로 반환합니다.
6.  **`onSuccess` 콜백**: `useMutation`에 정의된 `onSuccess` 콜백이 서버로부터 받은 데이터(`user`, `token`)와 함께 실행됩니다.
7.  **`useAuthStore`**: `onSuccess` 콜백 내에서 `authStore`의 `login(user, token)` 액션을 호출하여 전역 상태를 업데이트하고, `localStorage`에 토큰을 영속화합니다.
8.  **리다이렉션 및 리렌더링**: 로그인 성공 후 `react-router-dom`의 `navigate` 함수를 통해 메인 페이지로 이동합니다. 동시에 `useAuthStore`를 구독하고 있던 `Header` 등의 컴포넌트가 자동으로 리렌더링되어 '로그아웃', '마이페이지' 등의 메뉴를 표시합니다.
