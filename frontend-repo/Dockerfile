# 1) 빌드 스테이지: pnpm + Vite
FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install
COPY . .
RUN pnpm run build

# 2) 배포 스테이지: Nginx
FROM nginx:1.25-alpine

RUN rm -f /etc/nginx/conf.d/*.conf

ARG ENV=test
COPY docker/nginx/${ENV}.conf /etc/nginx/conf.d/default.conf

# 2-3) 정적 파일 복사
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
