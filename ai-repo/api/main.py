import os
import asyncio
import json
import logging
import re
import uuid
from contextlib import asynccontextmanager
import mysql.connector
from mysql.connector import Error

from fastapi import FastAPI, HTTPException
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer

import whisper
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

from deepface import DeepFace

from scraper import scrape_calendar_for_ids, scrape_recruit_details
from video_processor import extract_frames_per_second

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("analysis_service")

# 환경 변수 설정
DB_CONFIG = {
    'host': os.getenv("DB_HOST", "localhost"),
    'user': os.getenv("DB_USER", "your_user"),
    'password': os.getenv("DB_PASSWORD", "your_password"),
    'database': os.getenv("DB_NAME", "your_database"),
    'port': int(os.getenv("DB_PORT", 3306)),
}

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
ANALYSIS_REQUEST_TOPIC = "analysis-request-topic"
ANALYSIS_RESULT_TOPIC = "analysis-result-topic"
TRANSCRIPT_TOPIC = "transcript-topic"
ERROR_TOPIC = "analysis-error-topic"

# 디바이스 설정
TORCH_DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
WHISPER_DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

logger.info(f"사용 디바이스 (Torch): {TORCH_DEVICE}")
logger.info(f"사용 디바이스 (Whisper): {WHISPER_DEVICE}")

# === Whisper 모델 로딩 (한국어 인식 향상) ===
logger.info("Whisper 모델 로딩 시작...")
WHISPER_MODEL_NAME = os.getenv("WHISPER_MODEL_NAME", "small")  # base보다 small/medium이 ko 인식률이 보통 더 좋음
whisper_model = whisper.load_model(WHISPER_MODEL_NAME, device=WHISPER_DEVICE)
logger.info("Whisper 모델 로딩 완료.")

# === KoBERT 모델 로딩 ===
KOBERT_MODEL_DIR = os.getenv("KOBERT_MODEL_DIR", "/app/models/kobert")
logger.info(f"KoBERT 모델 로딩 경로: {KOBERT_MODEL_DIR}")

tokenizer = AutoTokenizer.from_pretrained(
    KOBERT_MODEL_DIR,
    local_files_only=True,
    trust_remote_code=True
)
kobert_model = AutoModelForSequenceClassification.from_pretrained(
    KOBERT_MODEL_DIR,
    local_files_only=True,
    trust_remote_code=True
).to(TORCH_DEVICE).eval()

logger.info("KoBERT 모델 로딩 완료.")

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

# ===============================
# Whisper 한국어 전사 + 문장 분할
# ===============================
def transcribe_audio_ko(path: str) -> dict:
    """
    Whisper 한국어 전사.
    - language='ko'로 고정
    - initial_prompt로 문장부호 사용 유도
    - temperature fallback으로 안정성 확보
    """
    options = dict(
        language="ko",
        task="transcribe",
        fp16=torch.cuda.is_available(),
        temperature=[0.0, 0.2, 0.4],
        condition_on_previous_text=True,
        initial_prompt="이 녹음은 한국어입니다. 표준 맞춤법과 띄어쓰기를 사용하고, "
                       "문장 끝에는 반드시 마침표(.) 또는 물음표(?) 또는 느낌표(!)를 붙이세요."
    )
    return whisper_model.transcribe(path, **options)


def split_sentences_with_timestamps(segments: list) -> list:
    """
    Whisper segments를 입력받아 문장부호(. ? ! 및 동아시아 부호) 기준으로 문장을 분할하고
    각 문장의 시작/종료 시각을 세그먼트 내 문자 위치 비율로 선형 보간해 근사 추정합니다.

    return 예시:
    [
        {"start": 0.12, "end": 1.83, "text": "첫 문장입니다."},
        {"start": 1.83, "end": 3.02, "text": "둘째 문장입니다!"}
    ]
    """
    sentence_list = []
    current_text = ""
    sent_start_time = None
    last_seg_end = 0.0

    for seg in segments or []:
        text = (seg.get("text") or "").strip()
        if not text:
            continue

        start = float(seg.get("start", 0.0))
        end = float(seg.get("end", 0.0))
        last_seg_end = end

        if sent_start_time is None:
            sent_start_time = start

        L = len(text)
        if L == 0:
            continue

        idx_start_in_seg = 0
        for i, ch in enumerate(text):
            if ch in ".?!。？！":
                # idx_start_in_seg ~ i 까지 조각을 현재 문장에 추가
                piece = text[idx_start_in_seg:i + 1]
                current_text += piece

                # 문자 위치 비율 * (seg duration)로 종료시각 근사
                ratio = (i + 1) / L
                sent_end_time = start + (end - start) * ratio

                clean_text = current_text.strip()
                if clean_text:
                    sentence_list.append({
                        "start": round(sent_start_time, 3),
                        "end": round(sent_end_time, 3),
                        "text": clean_text
                    })

                # 다음 문장을 위해 초기화
                current_text = ""
                next_ratio = (i + 1) / L
                sent_start_time = start + (end - start) * next_ratio
                idx_start_in_seg = i + 1

        # 세그먼트 끝까지 갔는데 문장부호가 없거나, 문장부호 이후 잔여 텍스트가 있으면 이어붙임
        leftover = text[idx_start_in_seg:]
        if leftover:
            current_text += leftover

    # 모든 세그먼트 처리 후 남은 잔여 텍스트를 마지막 문장으로 확정
    if current_text.strip():
        sentence_list.append({
            "start": round(sent_start_time if sent_start_time is not None else 0.0, 3),
            "end": round(last_seg_end, 3),
            "text": current_text.strip()
        })

    return sentence_list


# ===============================
# KoBERT 의도 예측
# ===============================
def predict_intent(text: str) -> str:
    """KoBERT 모델을 사용하여 텍스트의 의도를 예측합니다."""
    if not text or not text.strip():
        return "Unknown(-1)"

    inputs = tokenizer(
        text,
        add_special_tokens=True,
        max_length=128,
        padding="max_length",
        truncation=True,
        return_tensors="pt"
    )
    inputs = {k: v.to(TORCH_DEVICE) for k, v in inputs.items()}
    with torch.no_grad():
        logits = kobert_model(**inputs).logits
    idx = torch.argmax(logits, dim=1).item()
    return label_map.get(idx, f"Unknown({idx})")


# --- 핵심 분석 로직 ---
async def process_analysis_request(request: dict):
    """수신된 요청을 바탕으로 실제 영상/음성 분석을 수행하고 결과를 카프카로 발행합니다."""
    producer = AIOKafkaProducer(bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS)
    await producer.start()

    vid = request.get("answerAttemptUuid")
    path = request.get("videoPath")
    logger.info(f"분석 요청 수신: id={vid}, path={path}")

    try:
        if not path or not os.path.exists(path):
            err_msg = f"파일을 찾을 수 없습니다: {path}"
            logger.error(err_msg)
            await producer.send_and_wait(
                ERROR_TOPIC,
                json.dumps({"answerAttemptUuid": vid, "error": err_msg}, ensure_ascii=False).encode('utf-8')
            )
            return

        # --- Whisper 전사 ---
        logger.info(f"음성 추출 시작... ({vid})")
        whisper_result = transcribe_audio_ko(path)
        transcript = (whisper_result.get("text") or "").strip()

        await producer.send_and_wait(
            TRANSCRIPT_TOPIC,
            json.dumps({"answerAttemptUuid": vid, "transcript": transcript}, ensure_ascii=False).encode('utf-8')
        )
        logger.info(f"음성 추출 결과 발행 완료 ({vid})")

        # --- 의도 분석: 문장 분할(. ? !) 기준 적용 ---
        logger.info(f"의도 분석 시작... ({vid})")
        sentences = split_sentences_with_timestamps(whisper_result.get("segments", []))

        segment_intents = []
        for sent in sentences:
            intent = predict_intent(sent["text"])
            segment_intents.append({
                "start": sent["start"],
                "end": sent["end"],
                "text": sent["text"],
                "intent": intent
            })
        logger.info(f"의도 분석 완료: {len(segment_intents)}개 문장 ({vid})")

        # --- 얼굴 표정 분석 (DeepFace 사용) ---
        logger.info(f"표정 분석 시작... ({vid})")
        frames = await extract_frames_per_second(path)
        expressions = []

        for idx, frame in enumerate(frames):
            try:
                demographies = DeepFace.analyze(
                    img_path=frame,
                    actions=['emotion'],
                    enforce_detection=False
                )

                # DeepFace 버전 호환 처리 (dict 또는 list)
                sample = None
                if isinstance(demographies, list) and demographies:
                    sample = demographies[0]
                elif isinstance(demographies, dict):
                    sample = demographies

                if not sample or 'dominant_emotion' not in sample:
                    expressions.append({
                        "second": idx + 1,
                        "expression": "NO_FACE_DETECTED",
                        "score": 0.0
                    })
                    continue

                main_emotion = sample.get('dominant_emotion', 'UNKNOWN')
                scores = sample.get('emotion', {}) or {}
                dominant_score = float(scores.get(main_emotion, 0.0))

                expressions.append({
                    "second": idx + 1,
                    "expression": main_emotion,
                    "score": dominant_score
                })
            except Exception as e:
                logger.warning(f"프레임 {idx + 1} 표정 분석 중 오류 발생: {e}")
                expressions.append({
                    "second": idx + 1,
                    "expression": "ERROR",
                    "score": 0.0
                })

        logger.info(f"표정 분석 완료: {len(expressions)}개 프레임 ({vid})")

        # --- 최종 결과 발행 ---
        analysis_result = {
            "recordingId": vid,
            "transcript": transcript,
            "analysisResult": {
                "segments": segment_intents,
                "expressions": expressions
            }
        }
        await producer.send_and_wait(
            ANALYSIS_RESULT_TOPIC,
            json.dumps(analysis_result, ensure_ascii=False).encode('utf-8')
        )
        logger.info(f"최종 분석 결과 발행 완료 ({vid})")

    except Exception as e:
        logger.error(f"분석 중 오류 발생 ({vid}): {e}", exc_info=True)
        err_msg = f"분석 중 서버 오류 발생: {str(e)}"
        await producer.send_and_wait(
            ERROR_TOPIC,
            json.dumps({"answerAttemptUuid": vid, "error": err_msg}, ensure_ascii=False).encode('utf-8')
        )
    finally:
        await producer.stop()


def save_scraped_data_to_db(all_results: list):
    """
    스크레이핑된 전체 결과를 DB에 저장합니다.
    - 기업 정보는 'enterprise' 테이블에 저장 (중복 체크)
    - 채용 공고 정보는 'recruit' 테이블에 저장 (중복 체크)
    """
    saved_enterprises = 0
    saved_recruits = 0

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        logger.info("데이터베이스에 성공적으로 연결되었습니다.")

        for result in all_results:
            enterprise_name = result.get("기업명")
            recruit_info_list = result.get("채용정보", [])

            if not enterprise_name or not recruit_info_list:
                logger.warning(f"기업명 또는 채용정보가 없는 데이터는 건너뜁니다: {result}")
                continue

            cursor.execute(
                "SELECT enterprise_uuid FROM enterprise WHERE enterprise_name = %s",
                (enterprise_name,)
            )
            enterprise_record = cursor.fetchone()

            if enterprise_record:
                enterprise_uuid = enterprise_record['enterprise_uuid']
            else:
                enterprise_uuid = str(uuid.uuid4())
                insert_enterprise_query = """
                    INSERT INTO enterprise (enterprise_uuid, enterprise_name)
                    VALUES (%s, %s)
                """
                cursor.execute(insert_enterprise_query, (enterprise_uuid, enterprise_name))
                saved_enterprises += 1
                logger.info(f"새로운 기업 추가: {enterprise_name} (UUID: {enterprise_uuid})")

            for recruit_info in recruit_info_list:
                check_recruit_query = """
                    SELECT recruit_uuid FROM recruit
                    WHERE enterprise_uuid = %s AND position = %s AND category_sub = %s
                """
                cursor.execute(
                    check_recruit_query,
                    (
                        enterprise_uuid,
                        recruit_info.get("position"),
                        recruit_info.get("category_sub")
                    )
                )
                recruit_record = cursor.fetchone()

                if recruit_record:
                    logger.info(
                        f"이미 존재하는 채용 공고입니다. 건너뜁니다: {enterprise_name} - {recruit_info.get('position')}"
                    )
                    continue

                recruit_uuid = str(uuid.uuid4())
                insert_recruit_query = """
                    INSERT INTO recruit (recruit_uuid, enterprise_uuid, category_main, category_sub, position, task)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """
                recruit_data = (
                    recruit_uuid,
                    enterprise_uuid,
                    recruit_info.get("category_main"),
                    recruit_info.get("category_sub"),
                    recruit_info.get("position"),
                    recruit_info.get("task")
                )
                cursor.execute(insert_recruit_query, recruit_data)
                saved_recruits += 1

        conn.commit()
        logger.info(f"DB 저장 완료: {saved_enterprises}개 기업, {saved_recruits}개 채용 공고가 저장되었습니다.")

    except Error as e:
        logger.error(f"데이터베이스 작업 중 오류 발생: {e}", exc_info=True)
        if 'conn' in locals() and conn.is_connected():
            conn.rollback()
        raise HTTPException(status_code=500, detail=f"데이터베이스 오류: {e}")
    finally:
        if 'cursor' in locals() and cursor:
            cursor.close()
        if 'conn' in locals() and conn.is_connected():
            conn.close()
            logger.info("데이터베이스 연결이 종료되었습니다.")

    return {"saved_enterprises": saved_enterprises, "saved_recruits": saved_recruits}


# --- 카프카 컨슈머 ---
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
                asyncio.create_task(process_analysis_request(msg.value))
            except Exception as e:
                logger.error(f"메시지 처리 루프에서 오류 발생: {e}", exc_info=True)
    finally:
        await consumer.stop()
        logger.info("카프카 컨슈머가 종료되었습니다.")


# --- FastAPI 앱 라이프사이클 관리 ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    consumer_task = asyncio.create_task(consume_messages())
    yield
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


@app.post("/api/v1/scrape-jobs", summary="모든 채용 공고 크롤링 및 DB 저장 실행")
def run_full_scraping_process():
    """
    전체 스크레이핑 프로세스를 실행하고, 결과를 DB에 저장한 후 요약 정보를 반환합니다.
    1. 채용 달력에서 모든 공고 ID를 가져옵니다.
    2. 각 ID에 대해 상세 정보를 순차적으로 스크레이핑합니다.
    3. 모든 결과를 DB에 저장합니다.
    4. 최종 결과를 취합하여 JSON으로 반환합니다.
    """
    try:
        job_ids = scrape_calendar_for_ids()

        if not job_ids:
            raise HTTPException(status_code=404, detail="스크레이핑할 채용 공고를 찾을 수 없습니다.")

        all_results = []
        for job_id in job_ids:
            details = scrape_recruit_details(job_id)
            if details:
                all_results.append(details)

        logger.info(f"총 {len(all_results)}개의 공고에 대한 상세 정보 스크레이핑 완료.")

        db_save_summary = {}
        if all_results:
            db_save_summary = save_scraped_data_to_db(all_results)

        return {
            "status": "success",
            "totalJobsFound": len(job_ids),
            "jobsScraped": len(all_results),
            "db_summary": db_save_summary,
            "data": all_results
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        logger.error(f"전체 크롤링 프로세스 중 예측하지 못한 오류 발생: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"서버 내부 오류가 발생했습니다: {e}")