# 1) 빌드 스테이지
FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install
COPY . .
RUN pnpm run build

# 2) 배포 스테이지
FROM nginx:1.25-alpine

# 정적 파일 복사
COPY --from=builder /app/dist /usr/share/nginx/html

# build-arg 에 따라 default.conf 로 복사할 파일을 선택
ARG DEFAULT_CONF=test.conf
COPY docker/nginx/${DEFAULT_CONF} /etc/nginx/conf.d/default.conf

# upstream blue/green 은 그대로 포함
COPY docker/nginx/upstream_blue.conf  /etc/nginx/conf.d/upstream_blue.conf
COPY docker/nginx/upstream_green.conf /etc/nginx/conf.d/upstream_green.conf

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
