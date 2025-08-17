# 공통 프로젝트 부울경 2반 TEAM 06 

<div align="center">
  <img src="./exec/image/review_logo.png" alt="프로젝트 로고" width="320px" height="95px" />
  <h2>AI 기반 화상 면접 플랫폼</h2>
  <p>당신의 취업 성공을 위하여, AI 기반 질문 생성부터 피드백까지</p>
</div>

---

## 📑 목차
1. [프로젝트 소개](#프로젝트-소개)
2. [기술 스택](#기술-스택)
3. [주요 기능](#주요-기능)
4. [시스템 아키텍처](#시스템-아키텍처)
5. [실행 방법](#실행-방법)
6. [서비스 화면](#서비스-화면)
7. [개발 팀 소개](#개발-팀-소개)
8. [개발 일정](#개발-일정)
9. [산출물](#산출물)

## 🚀 프로젝트 소개
현대의 면접 준비는 단순히 질문을 외우는 것을 넘어서, **실제 면접 상황을 가상으로 체험하고 개선 포인트를 확인하는 것**이 중요합니다.  

이 프로젝트는 **AI 영상 분석 + 실시간 화상 면접 플랫폼**을 통해  
사용자가 **실전과 같은 환경**에서 면접을 연습하고, **피드백 리포트**를 받을 수 있도록 합니다.

🔗 [서비스 바로가기](https://i13e206.p.ssafy.io/)

## 🛠️ 기술 스택

### Frontend
- React, TypeScript, Vite
- Zustand (상태 관리)
- TailwindCSS

### Backend
- Spring Boot (Java 17)
- JPA, Spring Security
- Redis (세션 관리)
- Kafka (비동기 메시지 처리)

### AI
- Python (FastAPI)
- PyTorch / TensorFlow
- OpenVidu (화상 스트리밍)

### Infra & DevOps
- AWS EC2, S3, RDS
- Docker, Nginx
- GitLab CI/CD
- Prometheus + Grafana (모니터링)

---

## 💡 주요 기능

| 기능 | 설명 |
|------|------|
| **입력 데이터 기반 질문 생성** | 사용자가 업로드한 이력서, 자소서, 포트폴리오 등을 분석해 맞춤형 면접 질문을 생성 |
| **표정 감정 분석 제공** | 긍정, 중립, 부정의 감정을 녹화된 영상을 분석해 제공 |
| **음성 답변 분석 제공** | 답변 음성 데이터를 STT로 변환해 답변 의도 분석을 제공 |
| **AI 분석 리포트** | 감정 분석, 답변 의도, 모범 답안 생성 등 결과 제공 |
| **화상 면접 지원** | OpenVidu 기반 실시간 화상 환경 제공 |

---

## 📂 시스템 아키텍처

아래 다이어그램은 서비스의 인프라 및 통신 구조를 보여줍니다.  

![architecture](./exec/image/review_architecture.png)

- **사용자** → Nginx(443) → Backend(Spring Boot)  
- **Backend** → DB(RDS), Cache(Redis), Messaging(Kafka)  
- **AI 서버** → 면접 영상/음성 분석 → Backend 전달  
- **OpenVidu** → 실시간 화상 면접 지원  
- **Prometheus + Grafana** → 모니터링 및 알람

---

## ⚙️ 실행 방법

### 1. 환경 변수 설정
```bash
# .env 예시
DB_HOST=your-rds-url
DB_USER=admin
DB_PASSWORD=secret
REDIS_HOST=localhost
KAFKA_BROKER=localhost:9092

### 2. Docker 실행
# 백엔드 빌드 & 실행
cd backend
./gradlew build
docker build -t backend-app .

# 프론트엔드 실행
cd frontend
npm install -g pnpm
pnpm install
pnpm run build
docker build -t frontend-app .

# 도커 컴포즈 실행
docker-compose up -d
```

---

## 🖥️ 서비스 화면

---

## 👨‍👩‍👧‍👦 개발 팀 소개

---

## 🗓️ 개발 일정

---

## 📝 산출물
