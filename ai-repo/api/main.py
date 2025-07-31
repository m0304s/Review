import os
import asyncio
import json
import logging
from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer
import whisper
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from scraper import scrape_calendar_for_ids, scrape_recruit_details
import re

# 실제 분석 모듈을 임포트합니다. 이 파일들이 프로젝트 내에 존재해야 합니다.
from expression_model import expression_analyzer
from video_processor import extract_frames_per_second

# --- 1. 설정 및 로깅 ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("analysis_service")

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
ANALYSIS_REQUEST_TOPIC = "analysis-request-topic"
ANALYSIS_RESULT_TOPIC = "analysis-result-topic"
TRANSCRIPT_TOPIC = "transcript-topic"
ERROR_TOPIC = "analysis-error-topic"

# --- 2. AI 모델 로드 ---
logger.info("AI 모델 로딩 시작...")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
logger.info(f"사용 디바이스: {DEVICE}")

# Whisper 모델 로드
whisper_model = whisper.load_model("base")

# KoBERT 모델 로드
KOBERT_MODEL_DIR = os.getenv("KOBERT_MODEL_DIR", "./models/kobert")
logger.info(f"KoBERT 모델 로딩 경로: {KOBERT_MODEL_DIR}")
tokenizer = AutoTokenizer.from_pretrained(KOBERT_MODEL_DIR, local_files_only=True)
kobert_model = AutoModelForSequenceClassification.from_pretrained(
    KOBERT_MODEL_DIR,
    local_files_only=True
).to(DEVICE).eval()

logger.info("AI 모델 로딩 완료.")

# label_map은 기존 코드와 동일하게 유지
label_map = {
    0: '태도(창의성)', 1: '태도(표현력)', 2: '태도(감각/센스)', 3: '태도(성실성/꼼꼼함)',
    4: '태도(인내심)', 5: '태도(책임감)', 6: '태도(H/W, S/W 역량)', 7: '태도(보안 의식)',
    8: '태도(기술 지향)', 9: '태도(비판적 사고)', 10: '태도(주도성/추진력)', 11: '태도(종합적 관점)',
    12: '태도(고객 지향)', 13: '태도(윤리 의식)', 14: '태도(적극성/진취성)', 15: '태도(정보 수집 능력)',
    16: '태도(전문성)', 17: '태도(끈기/인내)', 18: '태도(소통 능력)', 19: '태도(대인관계)',
    20: '태도(설득력)', 21: '배경(개인적 특성)', 22: '배경(사적인 경험)', 23: '배경(가치관)',
    24: '기타(진정성-협업)', 25: '기타(진정성-직무)', 26: '인성(적응력)', 27: '인성(도전 정신)',
    28: '인성(갈등 관리)', 29: '인성(대처 능력)', 30: '인성(개선 의지)', 31: '기술/지식(브랜드 선호도)',
    32: '기술/지식(디자인 프로세스)', 33: '기술/지식(트렌드 이해)', 34: '기술/지식(장비/설비 이해)',
    35: '기술/지식(생산 계획)', 36: '기술/지식(교대 근무 이해)', 37: '기술/지식(개발 방법론)',
    38: '기술/지식(장애/위기 대처)', 39: '기술/지식(프로그래밍 능력)', 40: '기술/지식(회계)',
    41: '기술/지식(경영 지원/관리)', 42: '기술/지식(일정 관리)', 43: '기술/지식(고객 신념)',
    44: '기술/지식(스트레스 대처)', 45: '기술/지식(직업 의식)', 46: '기술/지식(연구 방법론)',
    47: '기술/지식(연구 수행 능력)', 48: '기술/지식(기술 활용 능력)', 49: '기술/지식(제품 분석)',
    50: '기술/지식(브랜드 전략)', 51: '기술/지식(영업 경험)'
}

def predict_intent(text: str) -> str:
    """KoBERT 모델을 사용하여 텍스트의 의도를 예측합니다."""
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

# --- 3. 핵심 분석 로직 ---
async def process_analysis_request(request: dict):
    """수신된 요청을 바탕으로 실제 영상/음성 분석을 수행하고 결과를 카프카로 발행합니다."""
    
    producer = AIOKafkaProducer(bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS)
    await producer.start()
    
    vid = request.get("answerAttemptUuid")
    path = request.get("videoPath")
    logger.info(f"분석 요청 수신: id={vid}, path={path}")

    try:
        if not os.path.exists(path):
            err_msg = f"파일을 찾을 수 없습니다: {path}"
            logger.error(err_msg)
            await producer.send_and_wait(ERROR_TOPIC, json.dumps({"answerAttemptUuid": vid, "error": err_msg}).encode('utf-8'))
            return

        # --- Whisper 전사 ---
        logger.info(f"음성 추출 시작... ({vid})")
        whisper_result = whisper_model.transcribe(path)
        transcript = whisper_result.get("text", "")
        await producer.send_and_wait(TRANSCRIPT_TOPIC, json.dumps({"answerAttemptUuid": vid, "transcript": transcript}).encode('utf-8'))
        logger.info(f"음성 추출 결과 발행 완료 ({vid})")

        # --- 의도 분석 ---
        logger.info(f"의도 분석 시작... ({vid})")
        sentences, curr, st = [], "", None
        for seg in whisper_result.get("segments", []):
            text = seg.get("text", "").strip()
            if st is None:
                st = seg.get("start", 0.0)
            curr += text
            if re.search(r"[\.\?\!\。\？\！]$", text):
                sentences.append((st, seg.get("end", 0.0), curr))
                curr, st = "", None
        if curr:
            last_end = whisper_result.get("segments", [])[-1].get("end", 0.0)
            sentences.append((st or 0.0, last_end, curr))

        segment_intents = []
        for s, e, sent in sentences:
            intent = predict_intent(sent)
            segment_intents.append({"start": s, "end": e, "text": sent, "intent": intent})
        logger.info(f"의도 분석 완료: {len(segment_intents)}개 세그먼트 ({vid})")
        
        # --- 얼굴 표정 분석 ---
        logger.info(f"표정 분석 시작... ({vid})")
        # ✅ 수정: extract_frames_per_second가 비동기 함수가 아니라면 await를 제거해야 합니다.
        # 만약 비동기 함수가 맞다면 그대로 두세요. 이전 오류를 바탕으로 비동기 함수로 가정합니다.
        frames = await extract_frames_per_second(path)
        expressions = []
        for idx, frame in enumerate(frames):
            # ✅ 수정: 'await'를 제거했습니다. 이 함수는 동기 함수입니다.
            res = expression_analyzer.analyze_expression(frame)
            expressions.append({
                "second": idx + 1,
                "expression": res.get("expression", "UNKNOWN"),
                "score": res.get("score", 0.0)
            })
        logger.info(f"표정 분석 완료: {len(expressions)}개 프레임 ({vid})")

        # --- 최종 결과 발행 ---
        analysis_result = {
            "answerAttemptUuid": vid,
            "transcript": transcript,
            "analysisResult": {
                "segments": segment_intents,
                "expressions": expressions
            }
        }
        await producer.send_and_wait(ANALYSIS_RESULT_TOPIC, json.dumps(analysis_result, ensure_ascii=False).encode('utf-8'))
        logger.info(f"최종 분석 결과 발행 완료 ({vid})")

    except Exception as e:
        logger.error(f"분석 중 오류 발생 ({vid}): {e}", exc_info=True)
        err_msg = f"분석 중 서버 오류 발생: {str(e)}"
        await producer.send_and_wait(ERROR_TOPIC, json.dumps({"answerAttemptUuid": vid, "error": err_msg}).encode('utf-8'))
    finally:
        await producer.stop()

# --- 4. 카프카 컨슈머 ---
async def consume_messages():
    """'analysis-request-topic'을 구독하고 메시지를 처리하는 비동기 컨슈머"""
    consumer = AIOKafkaConsumer(
        ANALYSIS_REQUEST_TOPIC,
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id='fastapi-analysis-group',
        value_deserializer=lambda m: json.loads(m.decode('utf-8'))
    )
    await consumer.start()
    logger.info("카프카 컨슈머가 시작되었습니다. 메시지를 기다립니다...")
    try:
        async for msg in consumer:
            try:
                # 수신한 각 메시지에 대해 분석 작업을 백그라운드 태스크로 실행
                asyncio.create_task(process_analysis_request(msg.value))
            except Exception as e:
                logger.error(f"메시지 처리 루프에서 오류 발생: {e}", exc_info=True)
    finally:
        await consumer.stop()
        logger.info("카프카 컨슈머가 종료되었습니다.")

# --- 5. FastAPI 앱 라이프사이클 관리 ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 앱 시작 시 카프카 컨슈머를 백그라운드 태스크로 실행
    consumer_task = asyncio.create_task(consume_messages())
    yield
    # 앱 종료 시 컨슈머 태스크를 안전하게 취소
    consumer_task.cancel()
    try:
        await consumer_task
    except asyncio.CancelledError:
        logger.info("컨슈머 태스크가 성공적으로 취소되었습니다.")

app = FastAPI(
    title="Kafka-연동 비디오 분석 API",
    version="1.0",
    lifespan=lifespan
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/api/v1/scrape-jobs", summary="모든 채용 공고 스크레이핑 실행")
def run_full_scraping_process():
    """
    전체 스크레이핑 프로세스를 동기적으로 실행하고 결과를 반환합니다.
    1. 채용 달력에서 모든 공고 ID를 가져옵니다.
    2. 각 ID에 대해 상세 정보를 순차적으로 스크레이핑합니다.
    3. 모든 결과를 취합하여 JSON으로 반환합니다.
    """
    try:
        # 1단계: 모든 공고 ID 가져오기
        job_ids = scrape_calendar_for_ids()
        
        if not job_ids:
            raise HTTPException(status_code=404, detail="스크레이핑할 채용 공고를 찾을 수 없습니다.")

        # 2단계: 각 공고의 상세 정보 순차적 스크레이핑
        all_results = []
        # (테스트를 위해 처음 5개만 실행하려면 -> for job_id in job_ids[:5]:)
        for job_id in job_ids:
            # scrape_recruit_details는 각 공고(기업)에 대한 단일 JSON 객체를 반환합니다.
            details = scrape_recruit_details(job_id)
            if details:
                # 성공적으로 스크레이핑된 결과만 리스트에 추가합니다.
                all_results.append(details)
        
        logger.info(f"총 {len(all_results)}개의 공고에 대한 상세 정보 스크레이핑 완료.")
        
        # 3단계: 최종 결과 반환
        return {
            "status": "success",
            "totalJobsFound": len(job_ids),
            "jobsScraped": len(all_results),
            "data": all_results
        }
    except HTTPException as e:
        # 미리 정의된 HTTP 예외는 그대로 전달합니다.
        raise e
    except Exception as e:
        logger.error(f"전체 스크레이핑 프로세스 중 예측하지 못한 오류 발생: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="서버 내부 오류가 발생했습니다.")
