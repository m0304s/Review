# 빌드 환경 설정
FROM node:22-alpine AS builder
WORKDIR /app

# pnpm 설치
RUN corepack enable && corepack prepare pnpm@latest --activate

# pnpm 설정 및 의존성 설치
COPY package.json pnpm-lock.yaml ./
RUN pnpm install

# 소스 복사 및 빌드
COPY . .
RUN pnpm run build

# 배포 환경 설정
FROM nginx:1.25-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
