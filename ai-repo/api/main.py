import os
import asyncio
import json
import logging
from fastapi import FastAPI
from kafka import KafkaConsumer, KafkaProducer
import whisper
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from expression_model import expression_analyzer
from video_processor import extract_frames_per_second

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("analysis_service")

# Kafka 설정
KAFKA_BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")

consumer = KafkaConsumer(
    'analysis-request-topic',
    group_id='fastapi-analysis',
    bootstrap_servers=KAFKA_BOOTSTRAP,
    value_deserializer=lambda m: json.loads(m.decode('utf-8'))
)
producer = KafkaProducer(
    bootstrap_servers=KAFKA_BOOTSTRAP,
    value_serializer=lambda v: json.dumps(v, ensure_ascii=False).encode('utf-8')
)

# FastAPI 앱 생성
app = FastAPI(title="Kafka-연동 비디오 분석 API", version="1.0")

# Whisper 모델 로드
logger.info("Loading Whisper model...")
whisper_model = whisper.load_model("base")
# KoBERT 모델 로드
KOBERT_MODEL_DIR = os.getenv("KOBERT_MODEL_DIR", "./models/kobert")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
logger.info(f"Loading KoBERT model from {KOBERT_MODEL_DIR} on {DEVICE}")
tokenizer = AutoTokenizer.from_pretrained(KOBERT_MODEL_DIR, local_files_only=True)
kobert_model = AutoModelForSequenceClassification.from_pretrained(
    KOBERT_MODEL_DIR,
    local_files_only=True
).to(DEVICE).eval()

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

async def process_analysis_request(request: dict):
    vid = request.get("answerAttemptUuid")
    path = request.get("videoPath")
    logger.info(f"Received analysis request: id={vid}, path={path}")
    if not os.path.exists(path):
        err = f"File not found: {path}"
        logger.error(err)
        producer.send("analysis-error-topic", {"recording_id": vid, "error": err})
        producer.flush()
        return

    # Whisper 전사
    logger.info("Starting transcription...")
    result = whisper_model.transcribe(path)
    transcript = result.get("text", "")
    producer.send("transcript-topic", {"recording_id": vid, "transcript": transcript})
    producer.flush()
    logger.info("Transcript published to transcript-topic")

    # 의도 분석
    logger.info("Starting intent analysis...")
    import re
    sentences, curr, st = [], "", None
    for seg in result.get("segments", []):
        text = seg.get("text", "").strip()
        if st is None:
            st = seg.get("start", 0.0)
        curr += text
        if re.search(r"[\.\?\!\。\？\！]$", text):
            sentences.append((st, seg.get("end", 0.0), curr)); curr, st = "", None
    if curr:
        last_end = result.get("segments")[-1].get("end", 0.0)
        sentences.append((st or 0.0, last_end, curr))

    segment_intents = []
    for s, e, sent in sentences:
        intent = predict_intent(sent)
        segment_intents.append({"start": s, "end": e, "text": sent, "intent": intent})
    logger.info(f"Intent analysis completed: {len(segment_intents)} segments")

    # 얼굴 표정 분석
    logger.info("Starting expression analysis...")
    frames = extract_frames_per_second(path)
    expressions = []
    for idx, frame in enumerate(frames):
        res = expression_analyzer.analyze_expression(frame)
        expressions.append({
            "second": idx + 1,
            "expression": res.get("expression", "UNKNOWN"),
            "score": res.get("score", 0.0)
        })
    logger.info(f"Expression analysis completed: {len(expressions)} frames")

    # 결과 발행
    analysis_result = {
        "recording_id": vid,
        "transcript": transcript,
        "segments": segment_intents,
        "expressions": expressions
    }

    print(analysis_result)
    
    producer.send("analysis-result-topic", analysis_result)
    producer.flush()
    logger.info("Analysis result published to analysis-result-topic")

import threading

@app.on_event("startup")
async def startup_event():
    logger.info("Starting Kafka consumer thread...")
    loop = asyncio.get_event_loop()
    def _consume_loop():
        for msg in consumer:
            try:
                req = msg.value
                logger.info(f"Kafka message received: {req}")
                asyncio.run_coroutine_threadsafe(process_analysis_request(req), loop)
            except Exception as e:
                logger.error(f"Error processing Kafka message: {e}")
    thread = threading.Thread(target=_consume_loop, daemon=True)
    thread.start()
@app.get("/health")
async def health():
    return {"status": "ok"}
