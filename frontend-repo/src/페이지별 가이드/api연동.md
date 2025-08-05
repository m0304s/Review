API 연동 시나리오: 면접 결과 목록 페이지

  백엔드 개발자로부터 다음과 같은 API 명세서를 받았다고 가정해 보겠습니다.

   * 기능: 로그인된 사용자의 모든 면접 결과 목록 가져오기
   * URL: https://api.re-view.com/v1/results
   * 메서드: GET
   * 인증: Authorization: Bearer {JWT토큰} 헤더 필요
   * 응답 데이터 (JSON):

   1     [
   2       {
   3         "resultId": "server-id-1",
   4         "interviewType": "기술 면접",
   5         "interviewDate": "2025-07-27T10:00:00Z",
   6         "finalScore": 88,
   7         "summaryText": "서버에서 온 AI 총평입니다."
   8       }
   9     ]

  ---

  1단계: API 주소 설정

  가장 먼저, 우리 API 클라이언트가 올바른 백엔드 서버를 바라보도록 주소를 설정합니다.

  파일: .env.local

   1 # 1. 목업 스위치를 주석 처리하여 비활성화합니다.
   2 # VITE_API_MOCKING=enabled
   3 
   4 # 2. 실제 백엔드 API의 기본 URL을 추가합니다.
   5 VITE_API_BASE_URL=https://api.re-view.com/v1

   * 이것만 하면 됩니다! 이제 apiClient는 모든 요청을 저 주소로 보내기 시작합니다.

  ---

  2단계: 데이터 타입(Type) 맞추기

  서버가 주는 데이터(resultId, finalScore 등)와 우리 프론트엔드가 사용하는 데이터(id, overallScore 등)의 이름이 다릅니다.
  src/types/result.ts 파일을 수정하여 서버의 명세와 일치시킵니다.

  파일: src/types/result.ts

    1 // ...
    2 export interface Result {
    3   id: string; // ⬅️ 서버에서는 resultId 이지만, 우리 프론트에서는 id로 계속 사용하고 싶습니다.
    4   userId: string;
    5   interviewType: string;
    6   interviewDate: string;
    7   overallScore: number; // ⬅️ 서버에서는 finalScore 입니다.
    8   summary: string; // ⬅️ 서버에서는 summaryText 입니다.
    9   // ...
   10 }

   * 중요: 타입만 보고, 서버 데이터와 우리 타입이 어떻게 다른지 인지합니다.

  ---

  3단계: API 함수 수정 (데이터 변환)

  이제 src/api/results.ts 파일의 getResultsAPI 함수를 수정하여, 서버로부터 받은 데이터를 우리 프론트엔드가 사용하기 좋은
  형태로 변환(transform)하는 로직을 추가합니다.

  파일: src/api/results.ts

    1 // ...
    2 import type { Result } from '@/types/result';
    3 
    4 // 1. 서버가 주는 데이터의 타입을 임시로 정의합니다.
    5 interface ServerResult {
    6   resultId: string;
    7   interviewType: string;
    8   interviewDate: string;
    9   finalScore: number;
   10   summaryText: string;
   11 }
   12 
   13 export const getResultsAPI = async (): Promise<Result[]> => {
   14   if (API_MOCKING_ENABLED) {
   15     // ... (목업 로직은 그대로 둡니다)
   16   }
   17
   18   // 2. 실제 API를 호출하고, 서버 데이터 타입으로 응답을 받습니다.
   19   const serverData = await apiClient.get<ServerResult[]>('/results');
   20
   21   // 3. 서버 데이터를 우리 프론트엔드 타입(Result)에 맞게 변환합니다. (가장 중요한 부분)
   22   const transformedData: Result[] = serverData.map(item => ({
   23     id: item.resultId, // resultId -> id
   24     interviewType: item.interviewType,
   25     interviewDate: new Date(item.interviewDate).toLocaleDateString('ko-KR'), // 날짜 포맷팅
   26     overallScore: item.finalScore, // finalScore -> overallScore
   27     summary: item.summaryText, // summaryText -> summary
   28     // --- 나머지 필드들은 서버 응답에 없으므로 기본값을 넣어주거나,
   29     // --- 상세 API 호출을 통해 받아와야 합니다.
   30     userId: 'unknown',
   31     questions: [],
   32     emotionData: { labels: [], datasets: [] },
   33   }));
   34
   35   // 4. 변환된 데이터를 반환합니다.
   36   return transformedData;
   37 };
   38 // ...

  끝입니다!

  이 세 단계를 거치면, ResultsListPage 컴포넌트의 코드는 단 한 줄도 수정할 필요 없이 실제 서버가 주는 데이터를 화면에
  보여주게 됩니다.

   * useQuery는 getResultsAPI가 목업 데이터를 주든, 실제 API 데이터를 주든 상관하지 않습니다. 그저 Promise<Result[]>를
     반환하기만 하면 됩니다.
   * 데이터 이름이 다른 문제는 API 계층(getResultsAPI 함수)에서 모두 처리되었기 때문에, 컴포넌트는 항상 일관된 형태(id,
     overallScore 등)의 데이터를 받습니다.

  이것이 바로 우리가 API 계층을 분리하고 타입 시스템을 도입한 것의 가장 큰 장점입니다. API 연동 작업이 특정
  파일(src/api/*.ts)에만 국한되므로, 다른 수많은 컴포넌트 코드를 건드릴 필요가 없어 매우 안정적이고 효율적입니다.
