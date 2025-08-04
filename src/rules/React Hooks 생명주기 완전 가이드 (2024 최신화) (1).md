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

# React Hooks 생명주기 완전 가이드 (2024 최신화)

React Hooks의 생명주기와 관련된 모든 규칙, 컨벤션, 패턴을 체계적으로 정리한 완전한 가이드입니다. **useEffect의 핵심 목적인 "외부 시스템과의 동기화"**에 초점을 맞춘 실무 적용 가능한 종합 가이드입니다.

## 📚 목차

1. [개요 및 핵심 개념](#개요-및-핵심-개념)
2. [기본 규칙 및 컨벤션](#기본-규칙-및-컨벤션)
3. [생명주기별 상세 가이드](#생명주기별-상세-가이드)
4. [고급 패턴 및 최적화](#고급-패턴-및-최적화)
5. [실무 적용 가이드](#실무-적용-가이드)
6. [TypeScript 통합 가이드](#typescript-통합-가이드)

---

## 🎯 개요 및 핵심 개념

### useEffect의 핵심 목적: 외부 시스템과의 동기화

```typescript
// ✅ useEffect의 올바른 사용: 외부 시스템과 동기화
const ChatRoom = ({ roomId }: { roomId: string }) => {
  useEffect(() => {
    // 외부 시스템(채팅 서버)과 연결
    const connection = createConnection(serverUrl, roomId);
    connection.connect();

    // 동기화 중단 시 정리
    return () => {
      connection.disconnect();
    };
  }, [roomId]); // roomId가 변경되면 재동기화
};

// ❌ useEffect의 잘못된 사용: 내부 상태 조작
const Counter = () => {
  const [count, setCount] = useState(0);

  // 이렇게 하지 마세요 - 내부 상태만 조작
  useEffect(() => {
    setCount(count + 1); // 무한 루프 발생!
  });
};
```

### 클래스 컴포넌트와의 생명주기 매핑

useEffect는 **componentDidMount, componentDidUpdate, componentWillUnmount의 역할을 모두 대체**합니다:

```typescript
// ✅ Mount와 Update 처리
useEffect(() => {
  // componentDidMount + componentDidUpdate 역할
  console.log("컴포넌트가 마운트되거나 업데이트됨");
}, [dependency]); // 의존성 배열로 업데이트 조건 제어

// ✅ Mount만 처리 (componentDidMount)
useEffect(() => {
  console.log("컴포넌트가 마운트됨");
}, []); // 빈 배열로 한 번만 실행

// ✅ Cleanup 처리 (componentWillUnmount)
useEffect(() => {
  const subscription = subscribeToSomething();

  return () => {
    // cleanup 함수 = componentWillUnmount 역할
    subscription.unsubscribe();
  };
}, []);
```

---

## 📋 기본 규칙 및 컨벤션

### Hooks 사용 규칙 (Rules of Hooks)

**Hooks는 항상 컴포넌트나 커스텀 훅의 최상위 레벨에서만 호출**해야 합니다:

```typescript
// ✅ 올바른 사용
const UserComponent = () => {
  const [user, setUser] = useState(null); // 최상위 레벨
  const userData = useUserData(); // 최상위 레벨

  useEffect(() => {
    // 로직
  }, []);

  return <div>...</div>;
};

// ❌ 잘못된 사용
const UserComponent = () => {
  if (condition) {
    const [user, setUser] = useState(null); // 조건문 내부 ❌
  }

  for (let i = 0; i < 10; i++) {
    useEffect(() => {}); // 반복문 내부 ❌
  }
};
```

### 의존성 배열 관리 컨벤션

**모든 의존성을 명시적으로 포함**해야 합니다:

```typescript
// ✅ 올바른 의존성 관리
const UserComponent = ({ userId, theme }: Props) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUser(userId, theme).then(setUser);
  }, [userId, theme]); // 사용하는 모든 외부 값 포함

  // ❌ 잘못된 예: 의존성 누락
  useEffect(() => {
    fetchUser(userId, theme).then(setUser);
  }, [userId]); // theme 누락으로 버그 발생 가능
};
```

### 객체/함수 의존성 처리

```typescript
// ✅ 안정적인 참조를 위한 useCallback/useMemo 활용
const UserList = () => {
  const [users, setUsers] = useState<User[]>([]);

  const fetchUsers = useCallback(async (filters: UserFilters) => {
    const result = await userApi.getUserList(filters);
    setUsers(result);
  }, []); // 안정적인 함수 참조

  const filters = useMemo(
    () => ({
      active: true,
      role: "user",
    }),
    []
  ); // 안정적인 객체 참조

  useEffect(() => {
    fetchUsers(filters);
  }, [fetchUsers, filters]); // 안정적인 참조들 사용
};
```

### 네이밍 컨벤션

**커스텀 훅은 항상 'use'로 시작하고 PascalCase 사용**:

```typescript
// ✅ 올바른 네이밍
const useUserData = (userId: string) => { ... };
const useLocalStorage = (key: string) => { ... };
const useDebounce = (value: string, delay: number) => { ... };

// ❌ 잘못된 네이밍
const getUserData = () => { ... }; // 'use' 접두사 없음
const userHook = () => { ... }; // 명확하지 않은 이름
```

---

## 🔄 생명주기별 상세 가이드

### 1. 마운트(Mount) 단계 규칙

#### 초기화 관련 컨벤션

```typescript
const UserDashboard = () => {
  // ✅ 상태 초기화는 컴포넌트 최상단에
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ 외부 시스템(API)과 동기화
  useEffect(() => {
    let ignore = false; // Race condition 방지

    const initializeData = async () => {
      try {
        const userData = await userApi.getUsers();
        if (!ignore) {
          setUsers(userData);
        }
      } catch (err) {
        if (!ignore) {
          setError("데이터 로딩 실패");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    initializeData();

    return () => {
      ignore = true; // 컴포넌트 언마운트 시 요청 무시
    };
  }, []); // 빈 배열로 한 번만 실행

  // ✅ 외부 시스템(DOM 이벤트)과 동기화
  useEffect(() => {
    const handleResize = () => {
      // 리사이즈 처리
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);
};
```

#### 마운트 단계 규칙

- **상태 초기화는 항상 컴포넌트 최상단에 선언**
- **외부 시스템과의 동기화는 useEffect 내부에서 처리**
- **Race condition 방지를 위한 ignore 플래그 사용**
- **전역 이벤트 리스너는 마운트 시 등록, 언마운트 시 해제**
- **타이머나 구독은 반드시 cleanup 함수에서 정리**

### 2. 업데이트(Update) 단계 규칙

#### 의존성 기반 업데이트 컨벤션

```typescript
const ProductDetail = ({ productId, category }: Props) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  // ✅ productId 변경 시에만 제품 정보와 동기화
  useEffect(() => {
    if (!productId) return; // Early return 패턴

    let ignore = false;

    productApi
      .getProduct(productId)
      .then((result) => {
        if (!ignore) {
          setProduct(result);
        }
      })
      .catch((error) => {
        if (!ignore) {
          console.error("제품 로딩 실패:", error);
        }
      });

    return () => {
      ignore = true;
    };
  }, [productId]); // productId만 의존성으로 설정

  // ✅ category 변경 시에만 관련 제품과 동기화
  useEffect(() => {
    if (!category) return; // 조건부 실행

    let ignore = false;

    productApi
      .getRelatedProducts(category)
      .then((result) => {
        if (!ignore) {
          setRelatedProducts(result);
        }
      })
      .catch((error) => {
        if (!ignore) {
          console.error("관련 제품 로딩 실패:", error);
        }
      });

    return () => {
      ignore = true;
    };
  }, [category]); // category만 의존성으로 설정

  // ✅ 여러 값에 의존하는 복합 동기화
  useEffect(() => {
    if (!product || !category) return; // 조건부 실행

    // 외부 분석 시스템과 동기화
    analyticsApi.trackProductView(product.id, category);
  }, [product, category]); // 모든 의존성 명시
};
```

#### 조건부 실행 패턴 강화

```typescript
const DataFetcher = ({ userId, isEnabled }: Props) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    // ✅ 조건부 실행 패턴 1: Early return
    if (!userId || !isEnabled) {
      setData(null);
      return;
    }

    // ✅ 조건부 실행 패턴 2: 조건부 로직
    const fetchData = async () => {
      try {
        const result = await api.getData(userId);
        setData(result);
      } catch (error) {
        console.error("데이터 로딩 실패:", error);
      }
    };

    fetchData();
  }, [userId, isEnabled]);

  // ✅ 조건부 실행 패턴 3: 의존성 배열에서 조건 제외
  useEffect(() => {
    // isEnabled가 true일 때만 실행
    if (!isEnabled) return;

    const interval = setInterval(() => {
      // 주기적 동기화
    }, 5000);

    return () => clearInterval(interval);
  }, [isEnabled]); // isEnabled만 의존성으로 설정
};
```

#### 업데이트 단계 규칙

- **각 useEffect는 단일 외부 시스템과의 동기화에 집중**
- **의존성 배열에는 실제 사용하는 모든 외부 값 포함**
- **조건부 실행은 useEffect 내부에서 early return으로 처리**
- **복잡한 의존성 로직은 별도 커스텀 훅으로 분리**
- **Race condition 방지를 위한 ignore 플래그 사용**

### 3. 언마운트(Unmount) 단계 규칙

#### Cleanup 함수 컨벤션

```typescript
const ChatComponent = ({ roomId }: { roomId: string }) => {
  const [messages, setMessages] = useState<Message[]>([]);

  // ✅ WebSocket과의 동기화
  useEffect(() => {
    const socket = new WebSocket(`ws://chat-server/${roomId}`);

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setMessages((prev) => [...prev, message]);
    };

    // ✅ 반드시 cleanup 함수에서 연결 해제
    return () => {
      socket.close();
    };
  }, [roomId]);

  // ✅ AbortController를 통한 비동기 작업 취소
  useEffect(() => {
    const abortController = new AbortController();

    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/messages/${roomId}`, {
          signal: abortController.signal,
        });
        const data = await response.json();
        setMessages(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("메시지 로딩 실패:", error);
        }
      }
    };

    fetchMessages();

    // ✅ 진행 중인 요청 취소
    return () => {
      abortController.abort();
    };
  }, [roomId]);
};
```

#### 언마운트 단계 규칙

- **모든 구독, 타이머, 이벤트 리스너는 반드시 해제**
- **진행 중인 비동기 작업은 AbortController로 취소**
- **메모리 누수 방지를 위해 참조 정리**
- **cleanup 함수는 항상 동기적으로 실행되도록 작성**
- **Strict Mode에서의 추가 실행 고려**

### 4. Strict Mode 고려사항

#### 개발 모드에서의 추가 실행 처리

```typescript
const StrictModeAwareComponent = () => {
  const [data, setData] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // ✅ Strict Mode에서의 추가 실행을 고려한 패턴
    if (isInitialized) return; // 이미 초기화된 경우 스킵

    const initialize = async () => {
      try {
        const result = await api.getData();
        setData(result);
        setIsInitialized(true);
      } catch (error) {
        console.error("초기화 실패:", error);
      }
    };

    initialize();
  }, [isInitialized]);

  // ✅ 외부 시스템과의 동기화는 항상 안전하게
  useEffect(() => {
    const connection = createConnection();
    connection.connect();

    return () => {
      connection.disconnect(); // 언제든 안전하게 정리
    };
  }, []);
};
```

#### Strict Mode 동작 이해

```typescript
// ✅ Strict Mode에서 안전한 패턴들

// 1. 멱등성 보장
useEffect(() => {
  // 같은 작업을 여러 번 실행해도 안전한 로직
  const connection = createConnection();
  connection.connect();

  return () => {
    connection.disconnect();
  };
}, [roomId]);

// 2. 상태 업데이트의 안전성
useEffect(() => {
  let ignore = false;

  const fetchData = async () => {
    const result = await api.getData();
    if (!ignore) {
      setData(result); // ignore 플래그로 안전한 상태 업데이트
    }
  };

  fetchData();

  return () => {
    ignore = true;
  };
}, []);

// 3. 외부 시스템과의 안전한 동기화
useEffect(() => {
  // 외부 시스템 연결
  const subscription = externalService.subscribe(callback);

  return () => {
    // 연결 해제는 항상 안전하게
    subscription.unsubscribe();
  };
}, []);
```

---

## 🚀 고급 패턴 및 최적화

### 커스텀 훅 생명주기 패턴

#### 재사용 가능한 외부 시스템 동기화 훅

```typescript
// ✅ 표준화된 외부 API와의 동기화 훅
const useApiData = <T>(
  apiCall: () => Promise<T>,
  dependencies: React.DependencyList = []
): {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
} => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    const abortController = new AbortController();

    try {
      setIsLoading(true);
      setError(null);

      const result = await apiCall();
      if (!abortController.signal.aborted) {
        setData(result);
      }
    } catch (err) {
      if (!abortController.signal.aborted) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
      }
    } finally {
      if (!abortController.signal.aborted) {
        setIsLoading(false);
      }
    }

    return () => abortController.abort();
  }, dependencies);

  useEffect(() => {
    const cleanup = fetchData();
    return cleanup;
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch };
};

// ✅ 외부 스토리지 시스템과의 동기화 훅
const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error("localStorage 저장 실패:", error);
      }
    },
    [key, storedValue]
  );

  // ✅ 다른 탭에서의 변경사항과 동기화
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.error("localStorage 파싱 실패:", error);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key]);

  return [storedValue, setValue] as const;
};
```

#### 표준화된 비동기 상태 관리

```typescript
// ✅ 표준화된 비동기 상태 관리
const useAsyncData = <T>(
  asyncFn: () => Promise<T>,
  dependencies: React.DependencyList = []
): {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
} => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const result = await asyncFn();

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, dependencies);

  return { data, isLoading, error };
};

// 사용 예시
const UserProfile = ({ userId }: { userId: string }) => {
  const { data: user, isLoading, error } = useAsyncData(
    () => userApi.getUser(userId),
    [userId]
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!user) return <div>사용자를 찾을 수 없습니다</div>;

  return <div>{user.name}</div>;
};
```

### 메모이제이션 생명주기 컨벤션

#### useMemo와 useCallback 활용

**비용이 큰 계산이나 자주 변경되지 않는 값에 대해서만 메모이제이션 적용**:

```typescript
const UserDashboard = ({ users }: { users: User[] }) => {
  // ✅ 비용이 큰 계산에 useMemo 사용
  const expensiveCalculation = useMemo(() => {
    return users.reduce((acc, user) => {
      // 복잡한 계산 로직
      return acc + calculateUserScore(user);
    }, 0);
  }, [users]);

  // ✅ 자식 컴포넌트에 전달되는 함수에 useCallback 사용
  const handleUserSelect = useCallback(
    (userId: string) => {
      // 사용자 선택 처리
      onUserSelect?.(userId);
    },
    [onUserSelect]
  );

  // ❌ 간단한 계산에는 메모이제이션 불필요
  const simpleCount = users.length; // useMemo 없이도 충분

  return (
    <div>
      <UserScore score={expensiveCalculation} />
      <UserList users={users} onSelect={handleUserSelect} />
    </div>
  );
};
```

#### 불필요한 메모이제이션 방지

```typescript
const OptimizedComponent = ({ data }: Props) => {
  // ❌ 불필요한 메모이제이션
  const simpleValue = useMemo(() => {
    return data.length; // 단순한 계산은 메모이제이션 불필요
  }, [data]);

  // ✅ 복잡한 계산만 메모이제이션
  const expensiveValue = useMemo(() => {
    return data.reduce((acc, item) => {
      // 복잡한 계산 로직
      return acc + complexCalculation(item);
    }, 0);
  }, [data]);

  // ❌ 불필요한 useCallback
  const simpleHandler = useCallback(() => {
    console.log("simple action"); // 단순한 함수는 useCallback 불필요
  }, []);

  // ✅ 자식 컴포넌트에 전달되는 함수만 useCallback
  const complexHandler = useCallback((id: string) => {
    // 복잡한 로직
    processComplexAction(id);
  }, []);
};
```

### React.memo와 훅 조합

```typescript
// ✅ React.memo와 훅을 조합한 최적화
const UserCard = React.memo(({ user, onEdit }: UserCardProps) => {
  // 내부 상태는 필요시에만 사용
  const [isExpanded, setIsExpanded] = useState(false);

  // 자식에게 전달되는 함수는 useCallback으로 안정화
  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const handleEdit = useCallback(() => {
    onEdit(user.id);
  }, [onEdit, user.id]);

  return (
    <div>
      <UserInfo user={user} expanded={isExpanded} />
      <Button onClick={handleToggle}>Toggle</Button>
      <Button onClick={handleEdit}>Edit</Button>
    </div>
  );
});
```

### 에러 처리 및 로딩 상태 관리

#### 에러 바운더리와 함께 사용

```typescript
const useErrorHandler = () => {
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (error) {
      // 외부 에러 추적 시스템과 동기화
      console.error("컴포넌트 에러:", error);
      errorTrackingService.captureException(error);
    }
  }, [error]);

  const handleError = useCallback((error: Error) => {
    setError(error);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { error, handleError, clearError };
};

// 사용 예시
const DataComponent = () => {
  const { error, handleError, clearError } = useErrorHandler();
  const [data, setData] = useState(null);

  useEffect(() => {
    let ignore = false;

    apiCall()
      .then((result) => {
        if (!ignore) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!ignore) {
          handleError(err); // 에러 발생 시 핸들러로 전달
        }
      });

    return () => {
      ignore = true;
    };
  }, [handleError]);

  if (error) {
    return (
      <div>
        <p>오류가 발생했습니다: {error.message}</p>
        <button onClick={clearError}>다시 시도</button>
      </div>
    );
  }

  return <div>{/* 정상 렌더링 */}</div>;
};
```

---

## 💼 실무 적용 가이드

### 상태 변경 시점별 컨벤션

#### 즉시 상태 변경

```typescript
const Counter = () => {
  const [count, setCount] = useState(0);

  // ✅ 단순한 상태 변경은 즉시 실행
  const increment = () => {
    setCount((prev) => prev + 1); // 이전 값 기반 업데이트
  };

  const decrement = () => {
    setCount((prev) => prev - 1);
  };

  return (
    <div>
      <span>{count}</span>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
    </div>
  );
};
```

#### 지연된 상태 변경 (디바운싱)

```typescript
const SearchInput = () => {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  // ✅ 외부 검색 시스템과의 동기화 (디바운싱)
  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        const results = await searchApi.search(query);
        setSearchResults(results);
      } catch (error) {
        console.error("검색 실패:", error);
      }
    }, 300); // 300ms 디바운싱

    return () => {
      clearTimeout(timeoutId);
    };
  }, [query]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="검색어 입력..."
      />
      <SearchResults results={searchResults} />
    </div>
  );
};
```

### 생명주기별 체크리스트

**마운트 단계:**

- [ ] 외부 시스템과의 동기화가 적절한가?
- [ ] Race condition 방지를 위한 ignore 플래그가 있는가?
- [ ] 전역 이벤트 리스너 등록 시 cleanup 함수가 있는가?
- [ ] Strict Mode에서의 추가 실행을 고려했는가?

**업데이트 단계:**

- [ ] 의존성 배열이 정확히 설정되었는가?
- [ ] 조건부 실행이 early return으로 처리되었는가?
- [ ] 각 useEffect가 단일 외부 시스템과 동기화하는가?
- [ ] 불필요한 재실행이 발생하지 않는가?

**언마운트 단계:**

- [ ] 모든 구독과 타이머가 해제되는가?
- [ ] 진행 중인 비동기 작업이 취소되는가?
- [ ] 메모리 누수가 발생하지 않는가?
- [ ] cleanup 함수가 동기적으로 실행되는가?

### useEffect 사용 시나리오별 가이드

```typescript
// ✅ 외부 API와 동기화
useEffect(() => {
  // API 호출
}, [dependencies]);

// ✅ DOM 이벤트와 동기화
useEffect(() => {
  // 이벤트 리스너 등록
  return () => {
    // 이벤트 리스너 해제
  };
}, [dependencies]);

// ✅ 타이머와 동기화
useEffect(() => {
  const timer = setInterval(() => {
    // 주기적 작업
  }, 1000);

  return () => clearInterval(timer);
}, [dependencies]);

// ✅ 구독과 동기화
useEffect(() => {
  const subscription = externalService.subscribe(callback);

  return () => subscription.unsubscribe();
}, [dependencies]);

// ✅ 로컬 스토리지와 동기화
useEffect(() => {
  localStorage.setItem(key, value);
}, [key, value]);
```

### 조건부 실행 패턴

```typescript
// ✅ 훅 내부에서 조건 처리
const UserProfile = ({ userId }: { userId?: string }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // 훅 내부에서 조건 처리
    if (!userId) return;

    userApi.getUser(userId).then(setUser);
  }, [userId]);

  // 조건부 렌더링
  if (!userId) return <div>사용자 ID가 필요합니다</div>;

  return <div>{user?.name}</div>;
};
```

---

## 🔧 TypeScript 통합 가이드

### 타입 안전한 useEffect 패턴

#### 제네릭을 활용한 타입 안전한 커스텀 훅

```typescript
// ✅ 타입 안전한 API 데이터 훅
interface ApiResponse<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

const useApiData = <T>(
  apiCall: () => Promise<T>,
  dependencies: React.DependencyList = []
): ApiResponse<T> => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    const abortController = new AbortController();

    try {
      setIsLoading(true);
      setError(null);

      const result = await apiCall();
      if (!abortController.signal.aborted) {
        setData(result);
      }
    } catch (err) {
      if (!abortController.signal.aborted) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
      }
    } finally {
      if (!abortController.signal.aborted) {
        setIsLoading(false);
      }
    }

    return () => abortController.abort();
  }, dependencies);

  useEffect(() => {
    const cleanup = fetchData();
    return cleanup;
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch };
};

// 사용 예시
interface User {
  id: string;
  name: string;
  email: string;
}

const UserProfile = ({ userId }: { userId: string }) => {
  const { data: user, isLoading, error } = useApiData<User>(
    () => userApi.getUser(userId),
    [userId]
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!user) return <div>사용자를 찾을 수 없습니다</div>;

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
};
```

#### 타입 안전한 이벤트 핸들러

```typescript
// ✅ 타입 안전한 이벤트 리스너 훅
const useEventListener = <K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  dependencies: React.DependencyList = []
) => {
  const savedHandler = useRef(handler);

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (event: WindowEventMap[K]) => {
      savedHandler.current(event);
    };

    window.addEventListener(eventName, eventListener);
    return () => {
      window.removeEventListener(eventName, eventListener);
    };
  }, [eventName, ...dependencies]);
};

// 사용 예시
const WindowResizeHandler = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEventListener("resize", (event) => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });
  });

  return (
    <div>
      <p>
        창 크기: {windowSize.width} x {windowSize.height}
      </p>
    </div>
  );
};
```

#### 타입 안전한 로컬 스토리지 훅

```typescript
// ✅ 타입 안전한 로컬 스토리지 훅
const useLocalStorage = <T>(
  key: string,
  initialValue: T,
  serializer?: {
    serialize: (value: T) => string;
    deserialize: (value: string) => T;
  }
) => {
  const defaultSerializer = {
    serialize: JSON.stringify,
    deserialize: JSON.parse,
  };

  const { serialize, deserialize } = serializer || defaultSerializer;

  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? deserialize(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, serialize(valueToStore));
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue, serialize]
  );

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          setStoredValue(deserialize(e.newValue));
        } catch (error) {
          console.error(`Error parsing localStorage key "${key}":`, error);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key, deserialize]);

  return [storedValue, setValue] as const;
};

// 사용 예시
interface UserPreferences {
  theme: 'light' | 'dark';
  language: string;
  notifications: boolean;
}

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    'user-preferences',
    {
      theme: 'light',
      language: 'ko',
      notifications: true,
    }
  );

  return (
    <PreferencesContext.Provider value={{ preferences, setPreferences }}>
      {children}
    </PreferencesContext.Provider>
  );
};
```

### 타입 안전한 의존성 배열

```typescript
// ✅ 타입 안전한 의존성 배열 관리
const useStableCallback = <T extends (...args: any[]) => any>(
  callback: T,
  dependencies: React.DependencyList
): T => {
  return useCallback(callback, dependencies);
};

// ✅ 타입 안전한 객체 의존성
const useStableObject = <T extends object>(
  obj: T,
  dependencies: React.DependencyList
): T => {
  return useMemo(() => obj, dependencies);
};

// 사용 예시
const UserList = ({ filters }: { filters: UserFilters }) => {
  const [users, setUsers] = useState<User[]>([]);

  // 안정적인 함수 참조
  const fetchUsers = useStableCallback(
    async (filters: UserFilters) => {
      const result = await userApi.getUserList(filters);
      setUsers(result);
    },
    [] // 의존성 배열
  );

  // 안정적인 객체 참조
  const stableFilters = useStableObject(filters, [
    filters.active,
    filters.role,
    filters.searchTerm,
  ]);

  useEffect(() => {
    fetchUsers(stableFilters);
  }, [fetchUsers, stableFilters]);

  return <UserListComponent users={users} />;
};
```

---

## 🎯 결론

이 가이드는 React Hooks의 생명주기와 관련된 모든 규칙, 컨벤션, 패턴을 체계적으로 정리한 완전한 참고서입니다.

**핵심 포인트:**

1. **useEffect의 핵심 목적**: 외부 시스템과의 동기화
2. **조건부 실행**: early return 패턴 활용
3. **Cleanup 함수**: 메모리 누수 방지의 핵심
4. **Strict Mode**: 개발 모드에서의 추가 실행 고려
5. **성능 최적화**: 적절한 메모이제이션 사용
6. **에러 처리**: 표준화된 패턴 적용
7. **TypeScript 통합**: 타입 안전성 보장

이러한 생명주기별 규칙과 컨벤션을 따르면 **안정적이고 성능이 좋은** React 애플리케이션을 구축할 수 있습니다. 특히 **외부 시스템과의 동기화**라는 useEffect의 핵심 목적을 명확히 이해하고, 조건부 실행 패턴과 cleanup 함수의 적절한 사용은 버그 방지와 성능 최적화에 핵심적인 역할을 합니다.

---

## 📚 참고 자료

### 공식 문서

- [React Hooks 공식 문서](https://react.dev/reference/react/hooks)
- [useEffect 완전 가이드](https://react.dev/learn/synchronizing-with-effects)
- [Hooks 사용 규칙](https://react.dev/warnings/invalid-hook-call-warning)
- [React 18 변경사항](https://react.dev/blog/2022/03/29/react-v18)

### 추가 학습 자료

- [React Hooks 패턴](https://reactpatterns.com/)
- [useEffect 완전 가이드 (Kent C. Dodds)](https://kentcdodds.com/blog/useeffect-vs-uselayouteffect)
- [React Hooks 최적화](https://react.dev/learn/render-and-commit)

### 실무 적용 자료

- [TypeScript와 React Hooks](https://react-typescript-cheatsheet.netlify.app/docs/hooks/intro/)
- [React Hooks 테스팅](https://testing-library.com/docs/react-testing-library/api#hooks)
- [React Hooks 디버깅](https://react.dev/learn/react-developer-tools)

### 커뮤니티 자료

- [React Hooks FAQ](https://react.dev/reference/react/hooks#frequently-asked-questions)
- [React Hooks 예제 모음](https://github.com/rehooks/awesome-react-hooks)
- [React Hooks 관련 블로그 포스트](https://overreacted.io/a-complete-guide-to-useeffect/)

---
