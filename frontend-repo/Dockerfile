FROM node:22-alpine AS builder
WORKDIR /app

<<<<<<< HEAD
# pnpm 설치
RUN corepack enable && corepack prepare pnpm@latest --activate

# pnpm 설정 및 의존성 설치
COPY package.json pnpm-lock.yaml ./
RUN pnpm install

# 소스 복사 및 빌드
=======
RUN corepack enable \
 && corepack prepare pnpm@latest --activate

# package.json만 복사
COPY package.json ./
# COPY pnpm-lock.yaml .
# 의존성 설치
RUN pnpm install

# 소스 복사 & 빌드
>>>>>>> 56030f6c7d69986419b58c8ddaaf69f434a1fd4a
COPY . .
RUN pnpm run build


# 2) 배포 스테이지: Nginx + upstream 심볼릭링크
FROM nginx:1.25-alpine

<<<<<<< HEAD
CMD ["nginx", "-g", "daemon off;"]
=======
# 2-1) 정적 파일 복사
COPY --from=builder /app/dist /usr/share/nginx/html

# 2-2) Nginx 설정 복사
COPY docker/nginx/default.conf       /etc/nginx/conf.d/default.conf
COPY docker/nginx/upstream_blue.conf  /etc/nginx/conf.d/upstream_blue.conf
COPY docker/nginx/upstream_green.conf /etc/nginx/conf.d/upstream_green.conf

# 2-3) 기본 심볼릭링크 (blue 쪽으로)
RUN ln -sf /etc/nginx/conf.d/upstream_blue.conf /etc/nginx/conf.d/upstream.conf

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
>>>>>>> 56030f6c7d69986419b58c8ddaaf69f434a1fd4a
