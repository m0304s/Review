# 1) 빌드 스테이지: pnpm + Vite
FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install
COPY . .
RUN pnpm run build

# 2) 배포 스테이지: Nginx + 설정 포함
FROM nginx:1.25-alpine

# 2-1) 빌드된 정적 파일 복사
COPY --from=builder /app/dist /usr/share/nginx/html

# 2-2) 리포지토리 내 Nginx 설정 파일 복사
# develop-fe 환경에선 test.conf 가 기본 설정으로 로드
COPY docker/nginx/test.conf           /etc/nginx/conf.d/default.conf
# upstream 분기용 blue/green conf
COPY docker/nginx/upstream_blue.conf  /etc/nginx/conf.d/upstream_blue.conf
COPY docker/nginx/upstream_green.conf /etc/nginx/conf.d/upstream_green.conf

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
