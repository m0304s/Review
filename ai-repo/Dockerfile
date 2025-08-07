FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    unzip \
    libglib2.0-0 \
    libnss3 \
    libgconf-2-4 \
    libfontconfig1 \
    ffmpeg \
    libgl1-mesa-glx \
    tini \
    && rm -rf /var/lib/apt/lists/*
RUN apt-get update && apt-get install -y ffmpeg

RUN wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
    && echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list \
    && apt-get update \
    && apt-get install -y google-chrome-stable

# 파이썬 라이브러리 설치
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# RUN pip install --no-cache-dir \
#     uvicorn==0.29.0 \
#     fastapi==0.110.1 \
#     python-dotenv==1.0.1 \
#     aiokafka==0.12.0 \
#     whisper==1.1.1 \
#     torch==2.2.2 \
#     transformers==4.40.1 \
#     opencv-python==4.10.0.84 \
#     moviepy==2.2.1 \
#     deepface==0.0.95 \
#     numba==0.61.2 \
#     mysql-connector-python==8.4.0 \
#     psutil==5.9.8 \
#     httpx==0.27.0 \
#     imageio==2.34.0 \
#     tf-keras

# 앱 소스 복사
COPY api    ./api
COPY models ./models
COPY .env   .env

EXPOSE 8000

# uvicorn 실행 커맨드
CMD ["tini", "--", "uvicorn", "main:app", "--app-dir", "api", "--host", "0.0.0.0", "--port", "8000", "--reload"]
