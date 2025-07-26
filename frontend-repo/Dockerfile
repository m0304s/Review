# 1) 빌드 스테이지: pnpm + Vite
FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install
COPY . .
RUN pnpm run build

# 2) 배포 스테이지: Nginx + conf 포함
FROM nginx:1.25-alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# 환경변수 ARG 없이 두 conf 모두 포함
COPY docker/nginx/test.conf    /etc/nginx/conf.d/test.conf
COPY docker/nginx/prod.conf    /etc/nginx/conf.d/prod.conf

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
