<div style="display: flex; align-items: center; gap: 20px; margin-bottom: 20px;">
  <img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" class="logo" width="120"/>
  <div style="display: flex; align-items: center; gap: 8px;">
    <img src="https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/cursor.png" alt="Cursor Icon" width="32" height="32"/>
    <img src="https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/cursor-text.png" alt="Cursor Text" width="80" height="32" style="object-fit: contain;"/>
  </div>
</div>

<div style="text-align: center; margin-bottom: 20px; font-size: 14px; color: #666; line-height: 1.6;">
  <strong>Hyeseong Ro</strong> collected information with <img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height: 16px; vertical-align: middle; margin: 0 4px;" alt="Perplexity"/> and wrote the content utilizing <img src="https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/cursor.png" style="height: 16px; vertical-align: middle; margin: 0 4px;" alt="Cursor"/> with MCP Tools <strong>SequentialThinking</strong> & <strong>Context7</strong>.
</div>

<div style="display: flex; align-items: center; justify-content: center; gap: 30px; margin: 30px 0; padding: 20px;">
  <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" alt="React" width="50" height="50"/>
    <span style="font-weight: 600; font-size: 14px;">React</span>
  </div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" alt="TypeScript" width="50" height="50"/>
    <span style="font-weight: 600; font-size: 14px;">TypeScript</span>
  </div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg" alt="Vite" width="50" height="50"/>
    <span style="font-weight: 600; font-size: 14px;">Vite</span>
  </div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
    <svg width="50" height="50" viewBox="0 0 24 24" fill="#06B6D4">
      <path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z"/>
    </svg>
    <span style="font-weight: 600; font-size: 14px;">TailwindCSS</span>
  </div>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
    <svg width="50" height="50" viewBox="0 0 24 24" fill="#F69220">
      <path d="M0 0h7v7H0zM8.5 0h7v7h-7zM17 0h7v7h-7zM0 8.5h7v7H0zM8.5 8.5h7v7h-7zM17 8.5h7v7h-7zM0 17h7v7H0zM8.5 17h7v7h-7zM17 17h7v7h-7z"/>
    </svg>
    <span style="font-weight: 600; font-size: 14px;">PNPM</span>
  </div>
</div>

# React + TypeScript + Vite + TailwindCSS + PNPM 프로젝트 완전 가이드

React 기반의 현대적인 프론트엔드 프로젝트에서 지켜야 할 종합적인 Best Practice를 체계적으로 정리했습니다.

## 📋 목차

1. [네이밍 컨벤션](#1-네이밍-컨벤션)
2. [Export/Import 관리](#2-exportimport-관리)
3. [TypeScript 최신 패턴](#3-typescript-최신-패턴)
4. [코드 스타일 가이드](#4-코드-스타일-가이드)
5. [TailwindCSS 최신 권장사항](#5-tailwindcss-최신-권장사항)
6. [상태 관리 현대화](#6-상태-관리-현대화)
7. [성능 최적화](#7-성능-최적화)
8. [에러 처리](#8-에러-처리)
9. [테스팅 전략](#9-테스팅-전략)
10. [프로젝트 구조](#10-프로젝트-구조)
11. [ESLint & Prettier 설정](#11-eslint--prettier-설정)
12. [배포 및 CI/CD](#12-배포-및-cicd)
13. [환경변수 관리](#13-환경변수-관리)
14. [타입 정의 모범 사례](#14-타입-정의-모범-사례)
15. [단일 책임 원칙 적용](#15-단일-책임-원칙-적용)
16. [접근성 (a11y) 고려](#16-접근성-a11y-고려)

---

## 1. 네이밍 컨벤션

### 파일명 & 컴포넌트명

- **컴포넌트 파일**: PascalCase 사용

```typescript
// ✅ 권장
UserProfile.tsx;
ProductCard.tsx;
NavigationHeader.tsx;
```

### 함수 & 변수

- **함수와 변수**: camelCase 사용

```typescript
// ✅ 권장
const getUserList = () => { ... };
const isAuthenticated = true;
const currentUser = null;
```

### 상태 관리 파일

- **Store 파일**: use + PascalCase 패턴

```typescript
// ✅ 권장
useUserStore.ts;
useAuthStore.ts;
useCartStore.ts;
```

---

## 2. Export/Import 관리

### Named Export 우선 사용

**Named export를 기본으로 사용**하는 것이 권장됩니다. 이는 다음과 같은 장점을 제공합니다:

- 명시적인 의존성 관리
- IDE의 자동완성 및 리팩토링 지원 향상
- Tree-shaking 최적화 효과

```typescript
// ✅ 권장: Named export
export const Button = () => { ... }
export const Modal = () => { ... }

// ❌ 비권장: Default export (특별한 경우 제외)
export default Button
```

### Import 문 정리

Import 문은 **세 영역으로 구분하여 정리**하는 것이 좋습니다:

1. 내장 라이브러리 (React 등)
2. 외부 라이브러리 (서드파티 모듈)
3. 내부 모듈 (프로젝트 내부 파일)

```typescript
// 1. 내장
import React, { useState, useEffect } from "react";

// 2. 외부 라이브러리
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

// 3. 내부 모듈
import { Button } from "@/components/ui/Button";
import { useUserStore } from "@/stores/useUserStore";
```

---

## 3. TypeScript 최신 패턴

### React.FC 사용 지양

최신 React + TypeScript에서는 **React.FC 사용을 지양**하고 직접 타입을 정의하는 것이 권장됩니다.

```typescript
// ❌ 비권장: React.FC 사용
const App: React.FC<AppProps> = ({ message }) => <div>{message}</div>;

// ✅ 권장: 직접 타입 정의
interface AppProps {
  message: string;
}

const App = ({ message }: AppProps) => <div>{message}</div>;
```

### Interface vs Type 적절한 사용

```typescript
// ✅ Interface: 객체 형태의 타입 정의
interface User {
  id: string;
  name: string;
  email: string;
}

// ✅ Type: 유니온, 인터섹션, 유틸리티 타입
type UserRole = "admin" | "user" | "guest";
type AdminUser = User & { role: "admin" };
type PartialUser = Partial<User>;
```

### Generic 활용

```typescript
// ✅ Generic 컴포넌트
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

const List = <T>({ items, renderItem }: ListProps<T>) => (
  <ul>
    {items.map((item, index) => (
      <li key={index}>{renderItem(item)}</li>
    ))}
  </ul>
);
```

---

## 4. 코드 스타일 가이드

### 기본 설정

- **언어**: TypeScript
- **들여쓰기**: 2 spaces
- **세미콜론**: 사용
- **따옴표**: 작은따옴표 사용

### 컴포넌트 구조

```typescript
// ✅ 권장 컴포넌트 구조
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface ComponentProps {
  title: string;
  onAction?: () => void;
}

const Component = ({ title, onAction }: ComponentProps) => {
  const [state, setState] = useState<string>("");

  useEffect(() => {
    // 사이드 이펙트 로직
  }, []);

  const handleClick = () => {
    onAction?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 bg-white rounded-lg shadow-md"
    >
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <button
        onClick={handleClick}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        액션
      </button>
    </motion.div>
  );
};

export { Component };
```

---

## 5. TailwindCSS 최신 권장사항

### 클래스 순서 최적화

TailwindCSS 클래스는 **논리적 순서**로 정렬하는 것이 좋습니다:

```typescript
// ✅ 권장: 논리적 순서
<div className="
  // 1. 레이아웃
  flex items-center justify-between
  // 2. 크기
  w-full h-12
  // 3. 간격
  p-4 m-2
  // 4. 색상
  bg-white text-gray-900
  // 5. 테두리
  border border-gray-200 rounded-lg
  // 6. 효과
  shadow-md hover:shadow-lg
  // 7. 반응형
  md:p-6 lg:w-auto
  // 8. 접근성
  focus:outline-none focus:ring-2 focus:ring-blue-500
">
```

### 컴포넌트별 스타일 추상화

```typescript
// ✅ 권장: 스타일 추상화
const buttonStyles = {
  base: "px-4 py-2 rounded-lg font-medium transition-colors",
  primary: "bg-blue-500 text-white hover:bg-blue-600 focus:ring-blue-500",
  secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500",
  danger: "bg-red-500 text-white hover:bg-red-600 focus:ring-red-500",
} as const;

const Button = ({ variant = "primary", ...props }: ButtonProps) => (
  <button
    className={`${buttonStyles.base} ${buttonStyles[variant]}`}
    {...props}
  />
);
```

### 접근성 고려

```typescript
// ✅ 권장: 접근성 고려
<button
  className="
    px-4 py-2 bg-blue-500 text-white rounded-lg
    hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    aria-label="사용자 프로필 열기"
  "
  aria-expanded={isOpen}
  aria-controls="user-menu"
>
  프로필
</button>
```

---

## 6. 상태 관리 현대화

### Zustand 사용 권장

Redux 대신 **Zustand**를 사용하는 것이 현대적입니다:

```typescript
// ✅ 권장: Zustand 사용
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface UserState {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  devtools(
    (set, get) => ({
      user: null,
      isLoading: false,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const user = await authService.login(credentials);
          set({ user, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        set({ user: null });
      },
    }),
    { name: "user-store" }
  )
);
```

### React Query 활용

```typescript
// ✅ 권장: React Query 사용
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// 데이터 조회
const useUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: () => userService.getUsers(),
    staleTime: 5 * 60 * 1000, // 5분
  });
};

// 데이터 변경
const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: CreateUserData) => userService.createUser(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};
```

---

## 7. 성능 최적화

### React.memo 활용

```typescript
// ✅ 권장: React.memo 사용
interface ExpensiveComponentProps {
  data: ComplexData[];
  onItemClick: (id: string) => void;
}

const ExpensiveComponent = React.memo<ExpensiveComponentProps>(
  ({ data, onItemClick }) => (
    <div>
      {data.map((item) => (
        <div key={item.id} onClick={() => onItemClick(item.id)}>
          {item.name}
        </div>
      ))}
    </div>
  )
);
```

### Lazy Loading

```typescript
// ✅ 권장: Lazy Loading
import { lazy, Suspense } from "react";

const HeavyComponent = lazy(() => import("./HeavyComponent"));

const App = () => (
  <Suspense fallback={<div>로딩 중...</div>}>
    <HeavyComponent />
  </Suspense>
);
```

### forwardRef 사용

```typescript
// ✅ 권장: forwardRef 사용
interface InputProps {
  label: string;
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, ...props }, ref) => (
    <div>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        ref={ref}
        className={`
          mt-1 block w-full rounded-md border-gray-300 shadow-sm
          focus:border-blue-500 focus:ring-blue-500
          ${error ? "border-red-500" : ""}
        `}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
);

Input.displayName = "Input";
```

---

## 8. 에러 처리

### TypeScript 기반 ErrorBoundary

```typescript
// ✅ 권장: TypeScript ErrorBoundary
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-lg font-semibold text-red-800">
            문제가 발생했습니다
          </h2>
          <p className="text-red-600">
            페이지를 새로고침하거나 잠시 후 다시 시도해주세요.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 에러 상태 관리

```typescript
// ✅ 권장: 에러 상태 관리
interface ApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

const useApiState = <T>() => {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  const execute = useCallback(async (apiCall: () => Promise<T>) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const data = await apiCall();
      setState({ data, isLoading: false, error: null });
    } catch (error) {
      setState({
        data: null,
        isLoading: false,
        error: error instanceof Error ? error.message : "알 수 없는 오류",
      });
    }
  }, []);

  return { ...state, execute };
};
```

---

## 9. 테스팅 전략

### Jest + React Testing Library

```typescript
// ✅ 권장: 컴포넌트 테스트
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("클릭 시 onAction이 호출되어야 한다", () => {
    const mockOnAction = jest.fn();

    render(<Button onAction={mockOnAction}>클릭</Button>);

    fireEvent.click(screen.getByRole("button", { name: "클릭" }));

    expect(mockOnAction).toHaveBeenCalledTimes(1);
  });

  it("disabled 상태일 때 클릭이 비활성화되어야 한다", () => {
    const mockOnAction = jest.fn();

    render(
      <Button onAction={mockOnAction} disabled>
        클릭
      </Button>
    );

    const button = screen.getByRole("button", { name: "클릭" });
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(mockOnAction).not.toHaveBeenCalled();
  });
});
```

### MSW를 활용한 API 모킹

```typescript
// ✅ 권장: MSW 설정
import { rest } from "msw";
import { setupServer } from "msw/node";

const server = setupServer(
  rest.get("/api/users", (req, res, ctx) => {
    return res(
      ctx.json([
        { id: "1", name: "홍길동", email: "hong@example.com" },
        { id: "2", name: "김철수", email: "kim@example.com" },
      ])
    );
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

---

## 10. 프로젝트 구조

### 도메인별 구조

```
src/
├── components/
│   ├── ui/           # 재사용 가능한 UI 컴포넌트
│   ├── forms/        # 폼 관련 컴포넌트
│   └── layout/       # 레이아웃 컴포넌트
├── hooks/            # 커스텀 훅
├── stores/           # 상태 관리
├── services/         # API 서비스
├── types/            # 타입 정의
├── utils/            # 유틸리티 함수
├── constants/        # 상수
└── pages/            # 페이지 컴포넌트
```

### API 모듈화

```typescript
// ✅ 권장: API 모듈화
// services/api.ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint);
  }

  post<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
```

### Axios 기반 API 모듈화

```typescript
// api/client.ts
import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 요청 인터셉터
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 토큰 만료 처리
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### 도메인별 API 분리

```typescript
// api/userApi.ts
import apiClient from "./client";
import type { User, CreateUserRequest } from "@/types/user";

export const userApi = {
  getUser: (id: string): Promise<User> =>
    apiClient.get(`/users/${id}`).then((res) => res.data),

  createUser: (data: CreateUserRequest): Promise<User> =>
    apiClient.post("/users", data).then((res) => res.data),

  updateUser: (id: string, data: Partial<User>): Promise<User> =>
    apiClient.put(`/users/${id}`, data).then((res) => res.data),
};
```

---

## 11. ESLint & Prettier 설정

### ESLint 설정

```json
// .eslintrc.json
{
  "extends": [
    "@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:jsx-a11y/recommended",
    "plugin:better-tailwindcss/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "plugins": [
    "@typescript-eslint",
    "react",
    "react-hooks",
    "jsx-a11y",
    "better-tailwindcss"
  ],
  "rules": {
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/explicit-module-boundary-types": "off",
    "better-tailwindcss/classnames-order": "warn",
    "better-tailwindcss/no-custom-classname": "warn"
  },
  "settings": {
    "react": {
      "version": "detect"
    }
  }
}
```

### Prettier 설정

```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### TypeScript 설정

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

---

## 12. 배포 및 CI/CD

### Vite 빌드 최적화

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "esnext",
    minify: "terser",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
          ui: ["framer-motion"],
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
```

---

## 13. 환경변수 관리

### 환경변수 타입 정의

```typescript
// types/env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_ENVIRONMENT: "development" | "production" | "test";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### 환경변수 유틸리티

```typescript
// utils/env.ts
export const env = {
  apiUrl: import.meta.env.VITE_API_URL,
  appName: import.meta.env.VITE_APP_NAME,
  isDevelopment: import.meta.env.VITE_ENVIRONMENT === "development",
  isProduction: import.meta.env.VITE_ENVIRONMENT === "production",
  isTest: import.meta.env.VITE_ENVIRONMENT === "test",
} as const;

// 환경변수 검증
export const validateEnv = () => {
  const requiredEnvVars = ["VITE_API_URL", "VITE_APP_NAME"] as const;

  for (const envVar of requiredEnvVars) {
    if (!import.meta.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`);
    }
  }
};
```

---

## 14. 타입 정의 모범 사례

### 기본 타입 정의

```typescript
// types/user.ts
export interface User {
  readonly id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateUserRequest = Omit<User, "id" | "createdAt" | "updatedAt">;
export type UpdateUserRequest = Partial<Pick<User, "name" | "avatar">>;

// types/api.ts
export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// types/common.ts
export type LoadingState = "idle" | "loading" | "success" | "error";

export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";
```

### 유틸리티 타입 활용

```typescript
// types/utils.ts
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type OptionalFields<T, K extends keyof T> = Omit<T, K> &
  Partial<Pick<T, K>>;

// 사용 예시
interface UserForm {
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
}

type CreateUserForm = RequiredFields<UserForm, "name" | "email">;
type UpdateUserForm = DeepPartial<UserForm>;
```

---

## 15. 단일 책임 원칙 적용

### 컴포넌트 설계

```typescript
// ✅ 좋은 예: 단일 책임
const UserProfile = ({ userId }: { userId: string }) => {
  const { user, isLoading, error } = useUser(userId); // 커스텀 훅으로 데이터 로직 분리

  if (isLoading) return <UserSkeleton />;
  if (error) return <ErrorMessage error={error} />;
  if (!user) return <UserNotFound />;

  return (
    <div className="p-4">
      <UserAvatar src={user.avatar} alt={user.name} />
      <UserInfo name={user.name} email={user.email} />
    </div>
  );
};

// 커스텀 훅으로 로직 분리
const useUser = (userId: string) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    userApi
      .getUser(userId)
      .then(setUser)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [userId]);

  return { user, isLoading, error };
};
```

### 비즈니스 로직 분리

```typescript
// hooks/useUserActions.ts
export const useUserActions = (userId: string) => {
  const queryClient = useQueryClient();

  const updateUser = useMutation({
    mutationFn: (data: UpdateUserRequest) => userApi.updateUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
    },
  });

  const deleteUser = useMutation({
    mutationFn: () => userApi.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  return { updateUser, deleteUser };
};

// 컴포넌트는 UI 로직에만 집중
const UserActions = ({ userId }: { userId: string }) => {
  const { updateUser, deleteUser } = useUserActions(userId);

  return (
    <div className="flex gap-2">
      <Button onClick={() => updateUser.mutate({ name: "새 이름" })}>
        수정
      </Button>
      <Button variant="danger" onClick={() => deleteUser.mutate()}>
        삭제
      </Button>
    </div>
  );
};
```

---

## 16. 접근성 (a11y) 고려

### 접근성을 고려한 컴포넌트

```typescript
// 접근성을 고려한 컴포넌트
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  children: React.ReactNode;
}

const Button = ({
  variant = "primary",
  children,
  className,
  ...props
}: ButtonProps) => {
  return (
    <button
      className={clsx(
        "px-4 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2",
        {
          "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500":
            variant === "primary",
          "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500":
            variant === "secondary",
          "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500":
            variant === "danger",
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
```

### 모달 접근성

```typescript
// components/Modal.tsx
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-black bg-opacity-50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={modalRef}
        className="relative bg-white rounded-lg p-6 max-w-md w-full mx-4"
        role="document"
      >
        <h2 id="modal-title" className="text-lg font-semibold mb-4">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
};
```

---

## 📚 참고 문헌

- [React 공식 문서](https://react.dev/)
- [TypeScript 핸드북](https://www.typescriptlang.org/docs/)
- [TailwindCSS 문서](https://tailwindcss.com/docs)
- [Vite 가이드](https://vitejs.dev/guide/)
- [Zustand 문서](https://github.com/pmndrs/zustand)
- [React Query 문서](https://tanstack.com/query/latest)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [MSW (Mock Service Worker)](https://mswjs.io/)
- [ESLint 플러그인](https://eslint.org/docs/latest/extend/plugins)
- [Prettier 플러그인](https://prettier.io/docs/en/plugins.html)
- [PNPM 워크스페이스](https://pnpm.io/workspaces)
- [React useId Hook (접근성 ID 생성)](https://react.dev/reference/react/useId)
- [WCAG (Web Content Accessibility Guidelines)](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 🎯 핵심 원칙

1. **타입 안전성**: TypeScript의 엄격한 타입 체크 활용
2. **성능 최적화**: React.memo, lazy loading 등 적극 활용
3. **접근성**: a11y 가이드라인 준수
4. **테스트 가능성**: 테스트하기 쉬운 코드 작성
5. **유지보수성**: 명확한 네이밍과 구조화
6. **확장성**: 미래 요구사항을 고려한 설계
7. **단일 책임**: 각 컴포넌트와 함수는 하나의 명확한 책임만 가짐
8. **모듈화**: 재사용 가능한 컴포넌트와 로직으로 분리

이 가이드를 따라 개발하면 현대적이고 유지보수하기 쉬운 React 애플리케이션을 구축할 수 있습니다.
