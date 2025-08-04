# 페이지 가이드: 05. 마이페이지 (Profile Page)

## 1. 개요

마이페이지는 사용자가 자신의 계정 정보를 관리하고, 면접 준비에 필요한 서류(이력서, 포트폴리오 등)를 업로드 및 관리하는 개인화된 공간입니다.

-   **파일 경로**: `src/pages/profile/ProfilePage.tsx`
-   **URL 경로**: `/profile` (로그인 필요)

## 2. 주요 기능

-   **프로필 정보 조회**: 사용자 이름, 이메일 등 기본 정보 확인
-   **프로필 정보 수정**: 이름, 닉네임 등 개인 정보 변경
-   **비밀번호 변경**: 현재 비밀번호 확인 후 새 비밀번호로 변경
-   **서류 관리**: 이력서, 포트폴리오 등 관련 문서를 업로드하고 목록을 관리
-   **회원 탈퇴**: 서비스 사용을 중단하고 계정을 영구적으로 삭제

## 3. 기술적 구현 상세

### 가. 상태 관리

마이페이지는 사용자 경험을 위해 클라이언트 상태와 서버 상태를 전략적으로 조합하여 사용합니다.

-   **클라이언트 상태 (Zustand)**:
    -   `useAuthStore`: 페이지 상단에 표시되는 사용자 이름 등 기본적인 프로필 정보는 `authStore`에서 가져와 즉시 보여줍니다. 이를 통해 API 요청을 기다리는 동안에도 기본적인 UI를 빠르게 렌더링하여 사용자 경험을 향상시킵니다.

-   **서버 상태 (TanStack Query)**:
    -   `useQuery`:
        -   `useQuery({ queryKey: ['profile'], ... })`: 페이지 진입 시 상세한 사용자 프로필 정보를 서버로부터 가져옵니다.
        -   `useQuery({ queryKey: ['myDocuments'], ... })`: 사용자가 업로드한 서류 목록을 가져옵니다.
    -   `useMutation`:
        -   프로필 수정, 비밀번호 변경, 회원 탈퇴, 서류 업로드/삭제 등 서버의 데이터를 변경하는 모든 작업에 `useMutation`을 사용합니다.
        -   **Query Invalidation**: `useMutation`의 `onSuccess` 콜백에서 `queryClient.invalidateQueries({ queryKey: [...] })`를 호출하는 것이 핵심 패턴입니다. 예를 들어, 프로필 정보 수정 성공 시 `['profile']` 쿼리를 무효화하여, TanStack Query가 자동으로 최신 데이터를 다시 가져오게 함으로써 UI를 동기화합니다.

### 나. 주요 컴포넌트

-   `ProfileHeader.tsx`: 사용자의 이름과 총 면접 횟수 같은 주요 통계를 표시하는 페이지 상단 헤더입니다.
-   `ProfileTabs.tsx`: '프로필 정보'와 '서류 관리' 탭 UI를 제공하고, 탭 간의 상태 전환을 관리합니다.
-   `ProfileTabContent.tsx`: 현재 활성화된 탭에 따라 `ProfileInfo` 또는 `DocumentsList` 컴포넌트를 조건부 렌더링합니다.
-   `ProfileInfo.tsx`: 사용자 정보를 보여주고, '수정', '비밀번호 변경' 버튼 클릭 시 각각의 모달을 엽니다.
-   `DocumentsList.tsx`: 업로드된 서류 목록을 보여주고, 필터링 및 미리보기 기능을 제공합니다.
-   `EditProfileModal.tsx`, `ChangePasswordModal.tsx`, `WithdrawalModal.tsx`: 각 기능에 맞는 폼을 담고 있는 재사용 가능한 모달 컴포넌트들입니다.

### 다. 데이터 흐름 (프로필 수정 예시)

1.  **초기 렌더링**: `ProfilePage`가 렌더링되면, `useAuthStore`에서 기본 사용자 이름을 가져와 `ProfileHeader`에 즉시 표시합니다. 동시에 `useQuery`가 상세 프로필 정보와 문서 목록을 서버에 요청합니다.
2.  **사용자 행동**: 사용자가 '수정' 버튼을 클릭하면 `EditProfileModal`이 열립니다.
3.  **데이터 변경**: 사용자가 폼을 수정하고 '저장' 버튼을 클릭하면, `useMutation`의 `mutate` 함수가 `updateProfileAPI`를 호출하여 서버에 `PUT /profile` 요청을 보냅니다.
4.  **`onSuccess` 콜백**: `useMutation`은 API 요청이 성공하면 `onSuccess` 콜백을 실행합니다.
5.  **Query Invalidation**: `onSuccess` 콜백 내에서 `queryClient.invalidateQueries({ queryKey: ['profile'] })`가 호출됩니다.
6.  **자동 Refetch**: `['profile']` 쿼리가 무효화되었으므로, TanStack Query는 이 쿼리를 사용하는 `ProfilePage`의 `useQuery`를 자동으로 다시 실행하여 최신 프로필 정보를 서버로부터 가져옵니다.
7.  **UI 동기화**: `ProfilePage`는 새로 받아온 데이터로 리렌더링되어, 사용자는 자신이 수정한 내용을 별도의 페이지 새로고침 없이 즉시 화면에서 확인할 수 있습니다.