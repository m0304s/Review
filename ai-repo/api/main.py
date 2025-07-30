import os
import asyncio
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

import whisper
from expression_model import expression_analyzer
from video_processor import extract_frames_per_second

# Whisper 모델 로드
whisper_model = whisper.load_model("base")

# Pydantic 스키마 정의
class VideoAnalysisRequest(BaseModel):
    recording_id: str
    video_path: str

class TranscriptionSegment(BaseModel):
    start: float
    end: float
    text: str

class FrameExpression(BaseModel):
    second: int
    expression: str
    score: float

class VideoAnalysisResponse(BaseModel):
    recording_id: str
    video_path: str
    transcript: str
    segments: list[TranscriptionSegment]
    expressions: list[FrameExpression]
    error_message: str | None = None

# FastAPI 앱 생성
app = FastAPI(title="비디오 종합 분석 API", version="1.0")

@app.post("/api/analyze/video", response_model=VideoAnalysisResponse)
async def analyze_video(req: VideoAnalysisRequest):
    vid, raw_path = req.recording_id, req.video_path
    # Windows 경로 정규화
    path = os.path.normpath(raw_path)

    # 파일 검사
    if not os.path.exists(path):
        raise HTTPException(404, f"파일을 찾을 수 없습니다: {path}")
    if not path.lower().endswith(".mp4"):
        raise HTTPException(400, "MP4 형식만 지원됩니다.")

    transcript = ""
    segments = []
    expressions = []
    error_msg = None

    try:
        # Whisper 전사(블로킹)와 프레임 추출(비동기) 병렬 실행
        task_trans = asyncio.to_thread(lambda: whisper_model.transcribe(path))
        task_frames = asyncio.create_task(extract_frames_per_second(path))
        result, frames = await asyncio.gather(task_trans, task_frames)

        # 전사 결과 파싱
        transcript = result.get("text", "")
        # 문장 마침표 기준으로 분할
        import re
        sentences = []
        current_text = ""
        current_start = None
        for seg in result.get("segments", []):
            text = seg.get("text", "").strip()
            if current_start is None:
                current_start = seg.get("start", 0.0)
            current_text += text
            # 문장 종결 기호 확인 (영문/한글 도트, 물음표, 느낌표)
            if re.search(r"[\.\?\!\。\？\！]$", text):
                sentences.append((current_start, seg.get("end", 0.0), current_text))
                current_text = ""
                current_start = None
        # 남은 텍스트 처리
        if current_text:
            last_end = result.get("segments", [])[-1].get("end", 0.0) if result.get("segments") else 0.0
            sentences.append((current_start or 0.0, last_end, current_text))
        # TranscriptionSegment에 할당
        segments = [
            TranscriptionSegment(start=s[0], end=s[1], text=s[2])
            for s in sentences
        ]

        # 프레임별 표정 분석
        for idx, frame in enumerate(frames):
            res = expression_analyzer.analyze_expression(frame)
            expressions.append(FrameExpression(
                second=idx + 1,
                expression=res.get("expression", "UNKNOWN"),
                score=res.get("score", 0.0)
            ))
    except Exception as e:
        error_msg = str(e)

    # 결과 JSON 생성 및 콘솔 출력
    output = {
        "recording_id": vid,
        "video_path": raw_path,
        "transcript": transcript,
        "segments": [s.dict() for s in segments],
        "expressions": [e.dict() for e in expressions],
        "error_message": error_msg
    }
    print(output)

    return output

@app.get("/health")
async def health():
    return {"status": "ok"}
