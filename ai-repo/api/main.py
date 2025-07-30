# requirements.txt
fastapi
uvicorn[standard]
torch
whisper
transformers
kafka-python

# main.py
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
KAFKA_BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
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
KOBERT_MODEL_DIR = os.getenv("KOBERT_MODEL_DIR", "./models/intent_classifier_final")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
logger.info(f"Loading KoBERT model from {KOBERT_MODEL_DIR} on {DEVICE}")
tokenizer = AutoTokenizer.from_pretrained(KOBERT_MODEL_DIR, local_files_only=True)
kobert_model = AutoModelForSequenceClassification.from_pretrained(
    KOBERT_MODEL_DIR,
    local_files_only=True
).to(DEVICE).eval()
# 라벨 맵 (생략)
label_map = {...}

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
