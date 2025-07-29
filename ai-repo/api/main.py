from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional

import os
import asyncio

from .expression_model import expression_analyzer
from .video_processor import extract_frames_per_second

app = FastAPI(
    title="얼굴 표정 분석 API",
    description="MP4 비디오 파일 경로를 받아 1초마다 프레임을 캡처하고 얼굴 표정을 분석합니다.",
    version="1.0.0"
)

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

@app.post("/api/analyze/video", response_model=VideoAnalysisResponse)
async def analyze_video_expressions_by_path(
    request: VideoAnalysisRequest
):
    recording_id = request.recording_id # 요청에서 녹화 ID 추출
    video_path = request.video_path
    output_filename = os.path.basename(video_path)

    print(f"녹화 ID: {recording_id}, 비디오 경로: {video_path}") # 디버깅을 위한 로그 추가

    if not os.path.exists(video_path):
        raise HTTPException(status_code=404, detail=f"지정된 비디오 파일 '{video_path}'을(를) 찾을 수 없습니다. 파일 경로 또는 접근 권한을 확인해주세요.")
    
    if not video_path.lower().endswith(".mp4"):
        raise HTTPException(status_code=400, detail="MP4 파일만 처리할 수 있습니다. 다른 형식의 파일이 요청되었습니다.")

    analysis_results = []
    total_frames_analyzed = 0
    overall_error_message = None

    try:
        if expression_analyzer is None:
            raise HTTPException(status_code=503, detail="표정 분석 모델이 초기화되지 않았습니다. FastAPI 서버 로그를 확인해주세요.")
        
        try:
            frames_bytes = await extract_frames_per_second(video_path)
            print(f"총 {len(frames_bytes)}개의 프레임이 비디오 '{output_filename}'에서 추출되었습니다. (녹화 ID: {recording_id})")
            
            for i, frame_bytes in enumerate(frames_bytes):
                result = expression_analyzer.analyze_expression(frame_bytes)
                analysis_results.append(
                    FrameExpression(
                        second=i + 1,
                        expression=result.get("expression", "UNKNOWN"),
                        score=result.get("score", 0.0),
                        message=result.get("message")
                    )
                )
            total_frames_analyzed = len(frames_bytes)
        except Exception as e:
            overall_error_message = (overall_error_message or "") + f"비디오 프레임/표정 분석 중 오류: {e}. "
            print(f"비디오 프레임/표정 분석 중 오류: {e}")

    except HTTPException:
        raise
    except Exception as e:
        overall_error_message = (overall_error_message or "") + f"미디어 처리 중 예기치 않은 오류: {e}. "
        print(f"미디어 처리 중 예기치 않은 오류: {e}")
    
    return VideoAnalysisResponse(
        recording_id=recording_id,
        video_filename=video_path,
        total_frames_analyzed=total_frames_analyzed if total_frames_analyzed is not None else 0,
        analysis_results=analysis_results,
        error_message=overall_error_message
    )

@app.get("/")
async def root():
    return {"message": "얼굴 표정 분석 API에 오신 것을 환영합니다! /docs 에서 API 문서를 확인하세요."}
