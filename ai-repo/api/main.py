import os
import asyncio
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

import whisper
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from expression_model import expression_analyzer
from video_processor import extract_frames_per_second

# Whisper 모델 로드
whisper_model = whisper.load_model("base")

# KoBERT 모델 로드
KOBERT_MODEL_DIR = os.getenv("KOBERT_MODEL_DIR", "./models/kobert")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
tokenizer = AutoTokenizer.from_pretrained(KOBERT_MODEL_DIR, local_files_only=True)
kobert_model = AutoModelForSequenceClassification.from_pretrained(
    KOBERT_MODEL_DIR,
    local_files_only=True
).to(DEVICE).eval()
# 라벨 맵 (필요시 수정)
label_map = {
    # --- 태도 (Attitude) ---
    0: '태도(창의성)',
    1: '태도(표현력)',
    2: '태도(감각/센스)',
    3: '태도(성실성/꼼꼼함)',
    4: '태도(인내심)',
    5: '태도(책임감)',
    6: '태도(H/W, S/W 역량)',
    7: '태도(보안 의식)',
    8: '태도(기술 지향)',
    9: '태도(비판적 사고)',
    10: '태도(주도성/추진력)',
    11: '태도(종합적 관점)',
    12: '태도(고객 지향)',
    13: '태도(윤리 의식)',
    14: '태도(적극성/진취성)',
    15: '태도(정보 수집 능력)',
    16: '태도(전문성)',
    17: '태도(끈기/인내)',
    18: '태도(소통 능력)',
    19: '태도(대인관계)',
    20: '태도(설득력)',

    # --- 배경 (Background) ---
    21: '배경(개인적 특성)',
    22: '배경(사적인 경험)',
    23: '배경(가치관)',

    # --- 기타 (Etc) ---
    24: '기타(진정성-협업)',
    25: '기타(진정성-직무)',

    # --- 인성 (Personality) ---
    26: '인성(적응력)',
    27: '인성(도전 정신)',
    28: '인성(갈등 관리)',
    29: '인성(대처 능력)',
    30: '인성(개선 의지)',

    # --- 기술/지식 (Technology) ---
    31: '기술/지식(브랜드 선호도)',
    32: '기술/지식(디자인 프로세스)',
    33: '기술/지식(트렌드 이해)',
    34: '기술/지식(장비/설비 이해)',
    35: '기술/지식(생산 계획)',
    36: '기술/지식(교대 근무 이해)',
    37: '기술/지식(개발 방법론)',
    38: '기술/지식(장애/위기 대처)',
    39: '기술/지식(프로그래밍 능력)',
    40: '기술/지식(회계)',
    41: '기술/지식(경영 지원/관리)',
    42: '기술/지식(일정 관리)',
    43: '기술/지식(고객 신념)',
    44: '기술/지식(스트레스 대처)',
    45: '기술/지식(직업 의식)',
    46: '기술/지식(연구 방법론)',
    47: '기술/지식(연구 수행 능력)',
    48: '기술/지식(기술 활용 능력)',
    49: '기술/지식(제품 분석)',
    50: '기술/지식(브랜드 전략)',
    51: '기술/지식(영업 경험)'
}

def predict_intent(text: str) -> str:
    inputs = tokenizer(
        text,
        add_special_tokens=True,
        max_length=128,
        padding="max_length",
        truncation=True,
        return_tensors="pt"
    )
    inputs = {k: v.to(DEVICE) for k, v in inputs.items()}
    with torch.no_grad():
        logits = kobert_model(**inputs).logits
    idx = torch.argmax(logits, dim=1).item()
    return label_map.get(idx, f"Unknown({idx})")

# Pydantic 스키마 정의
class VideoAnalysisRequest(BaseModel):
    recording_id: str
    video_path: str

class SegmentIntent(BaseModel):
    start: float
    end: float
    text: str
    intent: str

class FrameExpression(BaseModel):
    second: int
    expression: str
    score: float

class VideoAnalysisResponse(BaseModel):
    recording_id: str
    video_path: str
    transcript: str
    segments: list[SegmentIntent]
    expressions: list[FrameExpression]
    error_message: str | None = None

# FastAPI 앱 생성
app = FastAPI(title="비디오 종합 분석 API", version="1.0")

@app.post("/api/analyze/video", response_model=VideoAnalysisResponse)
async def analyze_video(req: VideoAnalysisRequest):
    vid, raw_path = req.recording_id, req.video_path
    path = os.path.normpath(raw_path)

    # 파일 유효성 검사
    if not os.path.exists(path):
        raise HTTPException(404, f"파일을 찾을 수 없습니다: {path}")
    if not path.lower().endswith(".mp4"):
        raise HTTPException(400, "MP4 형식만 지원됩니다.")

    transcript = ""
    segments: list[SegmentIntent] = []
    expressions: list[FrameExpression] = []
    error_msg = None

    try:
        # Whisper 전사와 프레임 추출 병렬 실행
        task_trans = asyncio.to_thread(whisper_model.transcribe, path)
        task_frames = asyncio.to_thread(extract_frames_per_second, path)
        result, frames = await asyncio.gather(task_trans, task_frames)

        # 전사 결과 파싱 및 문장 단위 분할
        transcript = result.get("text", "")
        import re
        sentences, current_text, current_start = [], "", None
        for seg in result.get("segments", []):
            text = seg.get("text", "").strip()
            if current_start is None:
                current_start = seg.get("start", 0.0)
            current_text += text
            if re.search(r"[\.\?\!\。\？\！]$", text):
                sentences.append((current_start, seg.get("end", 0.0), current_text))
                current_text, current_start = "", None
        if current_text:
            last_end = result.get("segments", [])[-1].get("end", 0.0)
            sentences.append((current_start or 0.0, last_end, current_text))

        # 문장별 intent 및 segment 구성
        for start, end, sentence in sentences:
            intent = await asyncio.to_thread(predict_intent, sentence)
            segments.append(SegmentIntent(
                start=start,
                end=end,
                text=sentence,
                intent=intent
            ))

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

    # 결과 반환
    return VideoAnalysisResponse(
        recording_id=vid,
        video_path=raw_path,
        transcript=transcript,
        segments=segments,
        expressions=expressions,
        error_message=error_msg
    )

@app.get("/health")
async def health():
    return {"status": "ok"}
