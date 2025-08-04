# 페이지 가이드: 04. 면접 결과 페이지 (Results Pages)

## 1. 개요

면접 결과 페이지는 사용자가 과거에 완료한 모든 면접의 목록을 확인하고, 각 면접에 대한 상세한 분석 결과를 다시 볼 수 있는 공간입니다. 데이터 조회 및 시각화가 핵심적인 페이지입니다.

-   **파일 경로**:
    -   `src/pages/results/ResultsListPage.tsx`
    -   `src/pages/results/ResultDetailPage.tsx`
-   **URL 경로**: `/results`, `/results/:id`

## 2. 주요 기능

-   **결과 목록 조회**: 완료한 모든 면접의 목록을 카드 형태로 조회합니다. (날짜, 면접 유형, 종합 점수 등 요약 정보 포함)
-   **결과 필터링**: 면접 유형(기술, 인성 등)에 따라 결과 목록을 클라이언트 사이드에서 필터링합니다.
-   **상세 결과 조회**: 특정 면접을 선택하여 아래와 같은 상세 분석 내용을 확인합니다.
    -   종합 평가 및 핵심 통계
    -   면접 중 감정 변화 그래프
    -   질문별 답변 영상 다시보기 및 AI 피드백

## 3. 기술적 구현 상세

### 가. 상태 관리

면접 결과 페이지는 서버로부터 데이터를 조회하는 기능이 핵심이므로, `TanStack Query`의 `useQuery`를 적극적으로 활용하여 서버 상태를 관리합니다.

-   **서버 상태 (TanStack Query)**:
    -   **`ResultsListPage.tsx`**: `useQuery({ queryKey: ['results'], queryFn: getResultsAPI })`를 사용하여 사용자가 완료한 전체 면접 목록 데이터를 가져옵니다. 이 데이터는 캐싱되어 다른 페이지 방문 후 다시 돌아와도 즉시 표시됩니다.
    -   **`ResultDetailPage.tsx`**: `react-router-dom`의 `useParams` 훅으로 URL의 동적 파라미터 `:id` 값을 가져옵니다. 이 `id`를 `queryKey`에 포함시켜 `useQuery({ queryKey: ['result', id], queryFn: () => getResultDetailAPI(id) })`를 호출합니다. 이를 통해 각 상세 페이지의 데이터가 개별적으로 캐싱됩니다.

-   **클라이언트 상태 (useState)**:
    -   `ResultsListPage.tsx` 내에서 `useState`를 사용하여 필터링 상태(`typeFilter`)를 관리합니다. 이 상태가 변경되면 `useMemo`를 사용해 `useQuery`로 가져온 전체 데이터 목록을 메모이제이션된 방식으로 필터링하여 화면에 보여줍니다.

### 나. 주요 컴포넌트

-   `ResultsMainContent.tsx`: 결과 목록 페이지의 전체적인 레이아웃과 데이터 페칭 로직(`useQuery`)을 포함하는 컨테이너 컴포넌트입니다.
-   `Filters.tsx`: 면접 유형별 필터링 UI를 제공하고, 선택된 필터 값을 부모 컴포넌트로 콜백 함수를 통해 전달합니다.
-   `ResultsList.tsx`: 필터링된 면접 결과 목록 배열을 `props`로 받아, 각 항목을 카드 UI로 매핑하여 렌더링합니다.
-   `ResultDetailSkeleton.tsx`: 상세 결과 페이지에서 `useQuery`가 `isLoading` 상태일 때 표시되는 스켈레톤 UI입니다.
-   `ResultSummary.tsx`: 상세 결과 페이지의 종합 평가 및 핵심 통계(평균 점수 등)를 보여주는 컴포넌트입니다.
-   `EmotionGraph.tsx`: 면접 영상 분석을 통해 도출된 사용자의 감정 변화 데이터를 그래프 형태로 시각화합니다.
-   `QuestionAnalysis.tsx`: 각 질문별 답변 영상, AI 피드백, 꼬리질문 등을 탭 UI 내부에 렌더링합니다.

### 다. 데이터 흐름 (상세 페이지 예시)

1.  **라우팅**: `ResultsListPage`에서 특정 카드를 클릭하면 `navigate('/results/some-id')`가 호출되어 상세 페이지로 이동합니다.
2.  **ID 추출**: `ResultDetailPage`가 렌더링되면서 `useParams` 훅을 통해 URL에서 `id`('some-id')를 추출합니다.
3.  **데이터 요청**: `useQuery`가 `queryKey`인 `['result', 'some-id']`로 캐시를 확인한 후, 캐시가 없으면 `getResultDetailAPI('some-id')`를 실행하여 서버에 상세 데이터를 요청합니다.
4.  **조건부 렌더링**: `useQuery`가 반환하는 상태에 따라 아래와 같이 다른 컴포넌트를 렌더링합니다.
    -   `isLoading`이 `true`이면: `ResultDetailSkeleton`을 표시합니다.
    -   `isError`가 `true`이면: 에러 메시지를 표시합니다.
    -   `isSuccess`가 `true`이면: 받아온 `data`를 `ResultSummary`, `EmotionGraph` 등 하위 컴포넌트에 `props`로 전달하여 전체 UI를 완성합니다.