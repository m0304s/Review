# Re-View 프론트엔드 개발 가이드

안녕하세요! Re-View 프론트엔드 프로젝트에 오신 것을 환영합니다.

이 문서는 프로젝트에 새로 참여하는 개발자를 위한 가이드입니다. 프로젝트의 기술 스택, 아키텍처, 그리고 핵심적인 개발 패턴을 설명하여 빠르게 적응하고 기여하실 수 있도록 돕는 것을 목표로 합니다.

현재 프로젝트는 실제 백엔드 API 연동을 위한 모든 준비가 완료된 상태이며, 견고하고 확장 가능한 구조를 갖추고 있습니다.

---

## 1. 핵심 아키텍처 철학

본 프로젝트는 **관심사 분리(Separation of Concerns)** 원칙을 기반으로 설계되었습니다. 각 기술 스택과 폴더는 명확한 책임을 가지며, 이를 통해 코드의 유지보수성, 확장성, 재사용성을 극대화합니다.

-   **UI (View)**: React 컴포넌트는 UI를 렌더링하는 책임만 가집니다. 데이터 로직이나 상태 관리 로직을 최소화합니다.
-   **서버 상태 관리**: `TanStack Query` (React Query)가 API 데이터의 fetching, caching, 동기화를 전담합니다. 컴포넌트는 `useQuery`나 `useMutation` 훅을 통해 서버 데이터에 접근합니다.
-   **클라이언트 상태 관리**: `Zustand`가 사용자의 인증 정보나 UI의 상태 등 전역 클라이언트 상태를 관리합니다.
-   **API 통신**: `axios` 인스턴스를 통해 모든 외부 API 요청을 `src/api` 폴더 내에서 중앙 관리합니다.

---

## 2. 시작하기 (Getting Started)

1.  **저장소 복제**:
    ```bash
    git clone [저장소 URL]
    cd Re-View
    ```

2.  **의존성 설치**:
    이 프로젝트는 `pnpm`을 패키지 매니저로 사용합니다.
    ```bash
    pnpm install
    ```

3.  **환경 변수 설정**:
    프로젝트 루트에 `.env.local` 파일을 생성하고 아래 내용을 복사하여 붙여넣으세요.
    ```
    # API Mocking을 활성화하려면 'enabled'로 설정하세요.
    # 개발 초기 단계나 백엔드 API가 준비되지 않았을 때 유용합니다.
    VITE_API_MOCKING=enabled

    # 실제 백엔드 API의 기본 URL을 입력합니다.
    VITE_API_BASE_URL=http://localhost:8080/api/v1
    ```

4.  **개발 서버 실행**:
    ```bash
    pnpm dev
    ```
    이제 `http://localhost:5173` (또는 터미널에 표시되는 다른 포트)에서 애플리케이션을 확인할 수 있습니다.

---

## 3. 폴더 구조

```
/src
├── 📂 api/              # ✅ API 통신 계층
│   ├── client.ts        # Axios 중앙 인스턴스 (인터셉터 포함)
│   └── *.ts             # 기능별 API 호출 함수 (auth, interview 등)
│
├── 📂 components/       # 재사용 가능한 컴포넌트
│   ├── 📂 layout/        # Header, Footer, AuthLayout 등 레이아웃
│   └── 📂 ui/             # Button, Card 등 범용 UI 컴포넌트
│
├── 📂 data/             # 목업(Mock) 데이터 및 정적 컨텐츠
│
├── 📂 pages/            # 라우팅 단위가 되는 페이지 컴포넌트
│
├── 📂 store/            # ✅ Zustand를 사용한 전역 클라이언트 상태 관리
│
├── 📂 types/            # ✅ 프로젝트 전역 TypeScript 타입 정의
│
├── App.tsx              # 라우터(react-router-dom) 설정
└── main.tsx             # 애플리케이션 최상위 진입점 (QueryClientProvider 설정)
```

---

## 4. API 연동 가이드 (How to Work)

**이 프로젝트에서 API를 연동하는 작업은 정해진 패턴을 따릅니다. 이 패턴을 숙지하는 것이 매우 중요합니다.**

### 시나리오: 새로운 기능 "공지사항 목록 보기" 추가하기

#### 1단계: 타입 정의 (`/types`)

먼저, API가 반환할 데이터의 형태를 `src/types/notice.ts` 파일에 정의합니다.

```typescript
// src/types/notice.ts
export interface Notice {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}
```

#### 2단계: API 함수 생성 (`/api`)

`src/api/notice.ts` 파일을 만들고, 실제 API를 호출하는 함수를 작성합니다. `apiClient`를 사용하면 인증 헤더 등은 자동으로 처리됩니다.

```typescript
// src/api/notice.ts
import apiClient from './client';
import type { Notice } from '@/types/notice';

export const getNoticesAPI = async (): Promise<Notice[]> => {
  // GET 요청을 보내고, 응답 데이터는 Notice 배열 타입일 것이라고 명시합니다.
  const data = await apiClient.get<Notice[]>('/notices');
  return data;
};
```

#### 3단계: 컴포넌트에서 `useQuery`로 데이터 사용 (`/pages` or `/components`)

이제 공지사항을 보여줄 컴포넌트에서 `useQuery` 훅을 사용하여 API 함수를 호출합니다.

```tsx
// src/pages/NoticePage.tsx
import { useQuery } from '@tanstack/react-query';
import { getNoticesAPI } from '@/api/notice';

export default function NoticePage() {
  const { data: notices = [], isLoading, isError } = useQuery({
    queryKey: ['notices'], // 이 데이터의 고유 키
    queryFn: getNoticesAPI, // 2단계에서 만든 함수
  });

  if (isLoading) return <p>공지사항을 불러오는 중...</p>;
  if (isError) return <p>오류가 발생했습니다.</p>;

  return (
    <ul>
      {notices.map(notice => (
        <li key={notice.id}>{notice.title}</li>
      ))}
    </ul>
  );
}
```

**데이터 생성/수정/삭제 (POST, PUT, DELETE)의 경우 `useQuery` 대신 `useMutation`을 사용하는 것을 제외하면 모든 패턴이 동일합니다.**

---

## 5. 목업 시스템 활용

백엔드 API가 준비되지 않았거나, 오프라인 환경에서 프론트엔드 UI를 개발해야 할 때 목업 시스템을 사용할 수 있습니다.

1.  `.env.local` 파일에서 `VITE_API_MOCKING` 값을 `enabled`로 설정합니다.
    ```
    VITE_API_MOCKING=enabled
    ```
2.  `src/data` 폴더에 `mockNoticesData.ts`와 같은 목업 데이터 파일을 만듭니다.
3.  `src/api/notice.ts`의 API 함수에 조건부 로직을 추가합니다.

    ```typescript
    // src/api/notice.ts
    const API_MOCKING_ENABLED = import.meta.env.VITE_API_MOCKING === 'enabled';

    export const getNoticesAPI = async (): Promise<Notice[]> => {
      if (API_MOCKING_ENABLED) {
        // 목업 모드일 때
        return new Promise(resolve => resolve(mockNoticesData));
      }
      // 실제 API 호출
      const data = await apiClient.get<Notice[]>('/notices');
      return data;
    };
    ```

이제 개발 서버를 재시작하면, 컴포넌트 코드는 전혀 수정하지 않아도 애플리케이션 전체가 목업 데이터를 사용하여 동작합니다.

---

## 6. 기술 스택 및 주요 라이브러리

### React
- **역할**: UI 라이브러리
- **선택 이유**:
    - **컴포넌트 기반 아키텍처**: 면접 세션, 결과 분석 등 복잡한 UI를 재사용 가능한 작은 단위로 분리하여 개발하고 유지보수하기 용이합니다.
    - **거대한 생태계**: `React Router`, `TanStack Query` 등 검증된 라이브러리를 활용하여 안정적이고 효율적으로 개발을 진행할 수 있습니다.
    - **선언적 UI**: 데이터의 상태에 따라 UI가 어떻게 보일지 명시적으로 작성할 수 있어, 면접 단계(준비 -> 답변 -> 피드백)와 같은 복잡한 상태 변화를 직관적으로 관리할 수 있습니다.

### TypeScript
- **역할**: JavaScript 타입 시스템
- **선택 이유**:
    - **데이터 무결성**: 면접 결과(`Result`), 사용자 정보(`User`) 등 복잡한 데이터 구조를 명확한 타입으로 정의하여, API 연동 시 발생할 수 있는 데이터 관련 버그를 컴파일 시점에 미리 방지합니다.
    - **개발 생산성**: 코드 자동 완성 및 타입 추론을 통해 개발 속도를 높이고, 다른 개발자가 작성한 코드의 의도를 쉽게 파악할 수 있습니다.
    - **유지보수성**: 타입 자체가 "살아있는 문서" 역할을 하여, 장기적으로 프로젝트를 유지보수하는 데 큰 도움이 됩니다.

### Vite
- **역할**: 빌드 도구 및 개발 서버
- **선택 이유**:
    - **빠른 개발 환경**: 네이티브 ES 모듈을 기반으로 한 매우 빠른 개발 서버 구동 속도와 즉각적인 HMR(Hot Module Replacement)을 제공하여 개발 경험을 극대화합니다.
    - **간결한 설정**: Webpack에 비해 훨씬 간결하고 직관적인 설정으로 프로젝트를 빠르게 구성할 수 있습니다.

### Tailwind CSS
- **역할**: 유틸리티 우선 CSS 프레임워크
- **선택 이유**:
    - **빠른 UI 개발**: 미리 정의된 유틸리티 클래스를 조합하여 JSX 내에서 직접 스타일을 적용하므로, 별도의 CSS 파일을 작성하는 시간을 줄이고 빠르게 UI 프로토타입을 만들 수 있습니다.
    - **일관된 디자인 시스템**: 프로젝트 전반에 걸쳐 일관된 색상, 간격, 폰트 스타일을 유지하기 용이합니다.
    - **쉬운 유지보수**: CSS 클래스 이름을 고민할 필요가 없고, 스타일이 해당 컴포넌트에 종속되어 있어 스타일 변경이 다른 부분에 미치는 영향을 걱정할 필요가 없습니다.

### TanStack Query (React Query)
- **역할**: 서버 상태 관리 라이브러리
- **선택 이유**:
    - **서버/클라이언트 상태 분리**: API를 통해 가져오는 '서버 상태'를 UI 상태와 명확하게 분리하여 관리할 수 있습니다. 이는 우리 아키텍처의 핵심입니다.
    - **코드 간소화**: `isLoading`, `isError`, `data` 상태를 자동으로 관리해주므로, 컴포넌트에서 `useState`와 `useEffect`를 사용한 복잡한 데이터 fetching 로직을 완전히 제거할 수 있습니다.
    - **강력한 캐싱**: API 응답을 자동으로 캐싱하여, 불필요한 네트워크 요청을 줄이고 사용자 경험과 애플리케이션 성능을 크게 향상시킵니다.

### Zustand
- **역할**: 전역 클라이언트 상태 관리 라이브러리
- **선택 이유**:
    - **단순함과 간결함**: Redux에 비해 훨씬 적은 보일러플레이트로 스토어를 생성하고 사용할 수 있어, 학습 곡선이 낮고 생산성이 높습니다.
    - **유연성**: `authStore`, `registerStore`처럼 기능별로 여러 스토어를 만들어 상태를 분리하여 관리하기 용이합니다.
    - **Props Drilling 해결**: 로그인 상태처럼 여러 컴포넌트가 공유해야 하는 상태를 props로 계속해서 내려줄 필요 없이, 필요한 컴포넌트에서 직접 스토어를 구독하여 사용할 수 있습니다.

### React Router DOM
- **역할**: 클라이언트 사이드 라우팅 라이브러리
- **선택 이유**:
    - **사실상의 표준**: React 생태계에서 가장 널리 사용되는 라우팅 라이브러리로, 안정성과 커뮤니티 지원이 보장됩니다.
    - **직관적인 API**: `createBrowserRouter`를 통해 라우팅 구조를 선언적으로 쉽게 정의할 수 있으며, `useNavigate`, `useParams`와 같은 훅을 통해 컴포넌트 내에서 라우팅 로직을 쉽게 제어할 수 있습니다.

### Axios
- **역할**: HTTP 클라이언트
- **선택 이유**:
    - **인터셉터(Interceptors)**: **이 프로젝트에서 Axios를 선택한 가장 중요한 이유입니다.** `api/client.ts`에서 요청(request) 인터셉터를 사용하여, 모든 API 요청에 자동으로 JWT 인증 토큰을 삽입합니다. 이를 통해 인증 처리를 중앙에서 한 번만 관리하면 되므로 매우 편리하고 안전합니다.
    - **편리한 API**: Promise 기반의 직관적인 API를 제공하며, 브라우저 호환성이 뛰어납니다.

---

궁금한 점이 있다면 언제든지 기존 팀원에게 문의해주세요. 함께 훌륭한 서비스를 만들어나가길 기대합니다!