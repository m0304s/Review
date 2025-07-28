# Re-View: AI 기반의 혁신적인 면접 준비 플랫폼

**Re-View**는 사용자가 실제와 같은 환경에서 면접을 연습하고, AI가 제공하는 객관적이고 심층적인 피드백을 통해 자신의 역량을 극대화할 수 있도록 설계된 차세대 면접 준비 플랫폼입니다.

<br/>

<!-- ## 🖼️ 스크린샷

*(여기에 서비스의 주요 화면 스크린샷을 추가하세요. 예: 랜딩 페이지, 면접 진행, 결과 분석)*

| 랜딩 페이지 | 면접 진행 | 결과 분석 |
| :---: | :---: | :---: |
| ![Landing Page](URL_TO_SCREENSHOT) | ![Interview Session](URL_TO_SCREENSHOT) | ![Results Page](URL_TO_SCREENSHOT) | -->

<br/>

## ✨ 핵심 기능 (Features)

Re-View는 성공적인 면접 준비를 위한 포괄적인 기능을 제공합니다.

- **🔐 사용자 인증 (Authentication)**
  - **멀티스텝 회원가입**: 체계적인 정보 입력을 유도하는 단계별 회원가입 프로세스
  - **로그인**: 이메일 및 소셜(Google, Kakao) 로그인을 통한 간편한 접근
  - **비밀번호 재설정**: 이메일 인증을 통한 안전한 비밀번호 찾기 기능

- **🤖 AI 면접 시뮬레이션 (AI Interview Simulation)**
  - **직무 선택**: 다양한 직무(프론트엔드, 백엔드 등)에 맞는 면접 세트 선택 가능
  - **실시간 영상/음성 녹화**: WebRTC 기반의 실시간 녹화를 통해 실제 면접 환경 재현
  - **대화형 AI**: 사용자의 답변에 따라 자연스럽게 이어지는 질문
  - **PT 면접 모드**: 발표 자료(PDF)를 업로드하고 발표를 연습하는 PT 면접 기능
  - **화이트보드**: 기술 면접 시, 문제 풀이를 위한 실시간 화이트보드 기능

- **📊 AI 결과 분석 및 리포트 (AI Analysis & Report)**
  - **종합 대시보드**: 면접 전체에 대한 핵심 지표 및 요약 제공
  - **감정 분석**: 답변 중 사용자의 표정 변화를 분석한 시계열 감정 그래프
  - **자세/시선 분석**: 불안정한 자세, 시선 처리 등 비언어적 요소 분석
  - **답변 분석**: 각 질문에 대한 답변 내용, 사용 어휘, 유창성 등을 평가하고 개선점 제안
  - **피드백 다시보기**: 녹화된 영상과 AI 피드백을 함께 보며 복기 가능

- **👤 마이페이지 (User Profile)**
  - **프로필 관리**: 개인 정보 수정 및 비밀번호 변경
  - **이력서/자소서 관리**: 여러 버전의 구직 서류를 업로드하고 관리
  - **면접 이력 조회**: 과거에 진행했던 모든 면접 기록과 결과 리포트 조회

## 🛠️ 기술 스택 및 선정 이유 (Tech Stack)

최신 기술 스택을 활용하여 사용자 경험과 개발 효율성을 극대화했습니다.

| 구분 | 기술 | 선정 이유 |
| --- | --- | --- |
| **Core** | `React 19` | 최신 React 기능을 활용하여 UI 개발의 효율성과 성능을 높였습니다. |
| | `TypeScript` | 정적 타입 시스템을 통해 코드의 안정성과 유지보수성을 확보했습니다. |
| | `Vite` | 빠른 빌드 속도와 HMR(Hot Module Replacement)으로 개발 생산성을 극대화했습니다. |
| **Styling** | `Tailwind CSS` | Utility-First 접근 방식으로 일관성 있고 빠르게 UI를 구축했습니다. |
| **State Mgmt** | `Zustand` | 가볍고 직관적인 API를 통해 복잡한 상태 로직을 간결하게 관리합니다. |
| **Data Fetching** | `TanStack Query` | 서버 상태 관리를 자동화하여 데이터 동기화, 캐싱, 재요청 로직을 효율적으로 처리합니다. |
| | `Axios` | Promise 기반의 HTTP 클라이언트로, 비동기 API 통신을 안정적으로 구현합니다. |
| **Routing** | `React Router` | 선언적인 라우팅으로 SPA(Single Page Application)의 페이지 전환을 관리합니다. |
| **Testing** | `Vitest`, `RTL` | Vite 환경에 최적화된 테스트 프레임워크와 사용자 관점의 테스트 라이브러리로 코드 품질을 보장합니다. |

## 🚀 시작하기 (Getting Started)

### 1. 사전 요구사항 (Prerequisites)

- [Node.js](https://nodejs.org/ko/) (v18.x 이상 권장)
- [pnpm](https://pnpm.io/installation)

### 2. 저장소 복제 및 의존성 설치

```bash
# 1. 프로젝트 저장소를 복제합니다.
git clone https://github.com/your-username/Re-View.git

# 2. 프로젝트 디렉토리로 이동합니다.
cd Re-View

# 3. pnpm을 사용하여 의존성을 설치합니다.
pnpm install
```

### 3. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고, 아래 `.env.example` 파일의 내용을 참고하여 환경 변수를 설정합니다.

```bash
# .env.example
VITE_API_BASE_URL=http://localhost:8080
```

> **VITE_API_BASE_URL**: 백엔드 API 서버의 주소입니다.

### 4. 개발 서버 실행

```bash
# 개발 서버를 실행합니다. (HMR 지원)
pnpm dev
```

이제 브라우저에서 `http://localhost:5173` (또는 Vite가 지정한 다른 포트)으로 접속할 수 있습니다.

### 5. 주요 스크립트

- **`pnpm build`**: 프로덕션용으로 프로젝트를 빌드합니다.
- **`pnpm lint`**: ESLint를 사용하여 코드 스타일을 검사하고 수정합니다.
- **`pnpm test`**: Vitest를 사용하여 단위/통합 테스트를 실행합니다.
- **`pnpm preview`**: 프로덕션 빌드 결과물을 로컬에서 미리 확인합니다.

## 📁 폴더 구조 (Folder Structure)

프로젝트는 기능별로 모듈화하여 유지보수성을 높였습니다.

```
/src
├── api/          # Axios 인스턴스 및 API 호출 함수
├── assets/       # 이미지, 폰트 등 정적 에셋
├── components/   # 기능별 재사용 가능한 컴포넌트
│   ├── auth/
│   ├── interview/
│   ├── landing/
│   ├── layout/
│   ├── profile/
│   ├── results/
│   └── ui/       # Button, Modal 등 범용 UI 컴포넌트
├── data/         # 목업 데이터 및 상수
├── pages/        # 라우팅의 단위가 되는 페이지 컴포넌트
├── store/        # Zustand를 사용한 전역 상태 관리 스토어
├── types/        # 프로젝트 전반에서 사용되는 TypeScript 타입 정의
├── App.tsx       # 최상위 컴포넌트 및 라우터 설정
└── main.tsx      # 애플리케이션 진입점
```

