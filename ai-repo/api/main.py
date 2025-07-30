# main.py
import os
from datetime import datetime
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from dotenv import load_dotenv
from pymongo import MongoClient

from expression_model     import expression_analyzer
from video_processor      import extract_frames_per_second

# 1) .env 파일에서 환경변수 로드
load_dotenv()

MONGO_USER = os.getenv("MONGO_ROOT_USER")
MONGO_PASS = os.getenv("MONGO_ROOT_PASS")
MONGO_HOST = os.getenv("MONGO_HOST", "localhost")
MONGO_PORT = os.getenv("MONGO_PORT", "27017")
MONGO_DB   = os.getenv("MONGO_DB_NAME")

# 2) MongoDB 클라이언트 초기화
MONGO_URI = (
    f"mongodb://{MONGO_USER}:{MONGO_PASS}"
    f"@{MONGO_HOST}:{MONGO_PORT}/?authSource=admin"
)
mongo_client = MongoClient(MONGO_URI)
db           = mongo_client[MONGO_DB]
collection   = db["video_analysis"]

# 3) FastAPI 앱 생성
app = FastAPI(
    title="얼굴 표정 분석 API",
    description="MP4 비디오 파일 경로를 받아 1초마다 프레임을 캡처하고 얼굴 표정을 분석합니다.",
    version="1.0.0"
)

# 4) 요청/응답 모델 정의
class VideoAnalysisRequest(BaseModel):
    recording_id: str
    video_path: str

class FrameExpression(BaseModel):
    second: int
    expression: str
    score: float

class VideoAnalysisResponse(BaseModel):
    recording_id: str
    video_filename: str
    total_frames_analyzed: int
    analysis_results: List[FrameExpression]
    error_message: Optional[str] = None

# 5) 비디오 분석 및 MongoDB 저장 엔드포인트
@app.post("/api/analyze/video", response_model=VideoAnalysisResponse)
async def analyze_video_expressions_by_path(request: VideoAnalysisRequest):
    recording_id = request.recording_id
    video_path   = request.video_path
    filename     = os.path.basename(video_path)

    # 파일 존재 여부 및 확장자 검사
    if not os.path.exists(video_path):
        raise HTTPException(
            status_code=404,
            detail=f"지정된 비디오 파일 '{video_path}'을(를) 찾을 수 없습니다."
        )
    if not video_path.lower().endswith(".mp4"):
        raise HTTPException(
            status_code=400,
            detail="MP4 파일만 처리할 수 있습니다."
        )

    analysis_results = []
    total_frames     = 0
    error_msg        = None

    try:
        # 프레임 추출
        frames = await extract_frames_per_second(video_path)
        # 각 프레임에 대해 표정 분석
        for idx, frame_bytes in enumerate(frames):
            result = expression_analyzer.analyze_expression(frame_bytes)
            analysis_results.append(
                FrameExpression(
                    second=idx + 1,
                    expression=result.get("expression", "UNKNOWN"),
                    score=result.get("score", 0.0)
                )
            )
        total_frames = len(frames)

    except Exception as e:
        error_msg = f"분석 중 오류: {e}"

    # 응답 객체 생성
    response = VideoAnalysisResponse(
        recording_id=recording_id,
        video_filename=filename,
        total_frames_analyzed=total_frames,
        analysis_results=analysis_results,
        error_message=error_msg
    )

    # MongoDB에 저장
    doc = response.dict()
    doc["created_at"] = datetime.utcnow()
    collection.insert_one(doc)

    return response

# 6) 루트 엔드포인트
@app.get("/")
async def root():
    return {
        "message": "얼굴 표정 분석 API에 오신 것을 환영합니다! /docs 에서 API 문서를 확인하세요."
    }
