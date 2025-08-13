import os
import asyncio
import json
import logging
import uuid
from contextlib import asynccontextmanager

# DB 커넥션 풀을 위해 pooling을 임포트합니다.
import mysql.connector
from mysql.connector import pooling, Error

from fastapi import FastAPI, HTTPException, Request
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer

# stable-ts(stable_whisper)를 사용합니다. (pip install stable-ts)
import stable_whisper
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

from deepface import DeepFace

# --- 로깅 설정 ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("analysis_service")


# ==============================================================================
#      모의(Mock) 구현: 실제 모듈이 없어도 실행 가능하도록 임시 함수를 만듭니다.
#      실제 프로젝트에서는 이 부분을 삭제하고 원래 모듈을 사용하세요.
# ==============================================================================
def scrape_calendar_for_ids():
    """스크레이핑할 ID 목록을 반환하는 모의 함수"""
    logger.warning("`scrape_calendar_for_ids`가 모의 함수로 실행됩니다.")
    return [f"job_id_{i}" for i in range(5)]

def scrape_recruit_details(job_id: str):
    """채용 상세 정보를 스크레이핑하는 모의 함수"""
    logger.warning(f"`scrape_recruit_details`가 모의 함수로 실행됩니다: {job_id}")
    return {
        "기업명": f"모의 기업 {(int(job_id.split('_')[-1]) % 2) + 1}",
        "채용정보": [{
            "position": f"모의 포지션 {job_id.split('_')[-1]}",
            "category_main": "IT, 컨텐츠", "category_sub": "소프트웨어 엔지니어",
            "task": "FastAPI 기반 분석 서비스 개발"
        }]
    }

async def extract_frames_per_second(video_path: str):
    """비디오에서 프레임을 추출하는 모의 함수 (비동기)"""
    logger.warning("`extract_frames_per_second`가 모의 함수로 실행됩니다.")
    # 실제 환경에서는 동영상 파일에서 프레임을 추출해 임시 파일로 저장하고
    # 그 경로 리스트를 반환해야 합니다. DeepFace는 파일 경로를 인자로 받습니다.
    # 테스트를 위해 빈 리스트를 반환합니다.
    return []


# ==============================================================================
#                             환경 변수 및 설정
# ==============================================================================
DB_CONFIG = {
    'host': os.getenv("DB_HOST", "localhost"),
    'user': os.getenv("DB_USER", "your_user"),
    'password': os.getenv("DB_PASSWORD", "your_password"),
    'database': os.getenv("DB_NAME", "your_database"),
    'port': int(os.getenv("DB_PORT", 3306)),
}
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
ANALYSIS_REQUEST_TOPIC = "analysis-request-topic"
ANALYSIS_RESULT_TOPIC = "analysis-result-topic"
TRANSCRIPT_TOPIC = "transcript-topic"
ERROR_TOPIC = "analysis-error-topic"
TORCH_DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

logger.info(f"사용 디바이스 (Torch & Whisper): {TORCH_DEVICE}")

# ==============================================================================
#                             AI 모델 로딩
# ==============================================================================
# === stable-whisper 모델 로딩 ===
logger.info("Stable-Whisper 모델 로딩 시작...")
WHISPER_MODEL_NAME = os.getenv("WHISPER_MODEL_NAME", "small")
# 모델 이름만 제공하면 라이브러리가 캐시에서 로드하거나 자동으로 다운로드합니다.
whisper_model = stable_whisper.load_model(WHISPER_MODEL_NAME, device=TORCH_DEVICE)
logger.info("Stable-Whisper 모델 로딩 완료.")

# === KoBERT 모델 로딩 ===
KOBERT_MODEL_DIR = os.getenv("KOBERT_MODEL_DIR", "skt/kobert-base-v1") # 로컬 경로가 없을 경우 HuggingFace Hub에서 다운
logger.info(f"KoBERT 모델 로딩 경로: {KOBERT_MODEL_DIR}")
use_local_files = os.path.isdir(KOBERT_MODEL_DIR)
if use_local_files:
    logger.info("로컬에 저장된 KoBERT 모델을 사용합니다.")
else:
    logger.warning(f"로컬 경로 '{KOBERT_MODEL_DIR}'를 찾을 수 없어 HuggingFace Hub에서 모델을 다운로드합니다.")

tokenizer = AutoTokenizer.from_pretrained(KOBERT_MODEL_DIR, local_files_only=use_local_files)
kobert_model = AutoModelForSequenceClassification.from_pretrained(KOBERT_MODEL_DIR, local_files_only=use_local_files).to(TORCH_DEVICE).eval()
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

# ==============================================================================
#                              분석 로직 함수
# ==============================================================================
def transcribe_audio_ko(path: str) -> dict:
    """stable-whisper를 사용해 오디오를 텍스트로 변환하고 세그먼트를 반환합니다."""
    try:
        # regroup=True 옵션은 단어들을 문맥에 맞게 재구성하여 더 자연스러운 문장을 만듭니다.
        result = whisper_model.transcribe(path, language="ko", regroup=True, vad=True)
        # 결과를 호환 가능한 dict 형태로 재구성
        return {
            "text": result.text,
            "segments": [
                {"start": seg.start, "end": seg.end, "text": seg.text.strip()}
                for seg in result.segments
            ]
        }
    except Exception as e:
        logger.error(f"음성 인식 중 오류 발생: {e}", exc_info=True)
        return {"text": "", "segments": []}

def predict_intent(text: str) -> str:
    """KoBERT 모델을 사용하여 텍스트의 의도를 예측합니다."""
    if not text or not text.strip():
        return "분석 불가"

    inputs = tokenizer(
        text, return_tensors="pt", max_length=128, padding="max_length", truncation=True
    )
    inputs = {k: v.to(TORCH_DEVICE) for k, v in inputs.items()}
    with torch.no_grad():
        logits = kobert_model(**inputs).logits
    idx = torch.argmax(logits, dim=1).item()
    return label_map.get(idx, f"알 수 없음({idx})")


async def process_analysis_request(request_data: dict, producer: AIOKafkaProducer):
    """Kafka 메시지를 받아 영상 분석을 수행하고 결과를 다시 Kafka로 전송합니다."""
    vid = request_data.get("answerAttemptUuid")
    path = request_data.get("videoPath")
    logger.info(f"분석 시작: id={vid}, path={path}")

    try:
        if not path or not os.path.exists(path):
            raise FileNotFoundError(f"파일을 찾을 수 없습니다: {path}")

        # 1. 음성 인식 (STT) - CPU 바운드 작업을 스레드에서 실행
        whisper_result = await asyncio.to_thread(transcribe_audio_ko, path)
        transcript = whisper_result.get("text", "").strip()
        await producer.send_and_wait(
            TRANSCRIPT_TOPIC,
            json.dumps({"answerAttemptUuid": vid, "transcript": transcript}, ensure_ascii=False).encode()
        )
        logger.info(f"음성 인식 완료 및 전송: {vid}")

        # 2. 의도 분석
        segment_intents = []
        for seg in whisper_result.get("segments", []):
            if seg_text := seg.get("text"):
                intent = await asyncio.to_thread(predict_intent, seg_text)
                segment_intents.append({**seg, "intent": intent})
        logger.info(f"의도 분석 완료: {len(segment_intents)}개 문장 ({vid})")

        # 3. 표정 분석
        frames = await extract_frames_per_second(path)
        expressions = []
        for idx, frame_path in enumerate(frames):
            try:
                # DeepFace 분석도 CPU를 많이 사용하므로 스레드에서 실행
                analysis_result = await asyncio.to_thread(
                    DeepFace.analyze, img_path=frame_path, actions=['emotion'], enforce_detection=False
                )
                sample = analysis_result[0] if isinstance(analysis_result, list) else analysis_result
                main_emotion = sample.get("dominant_emotion", "감지 안됨")
                score = sample.get("emotion", {}).get(main_emotion, 0.0)
                expressions.append({"second": idx + 1, "expression": main_emotion, "score": float(score)})
            except Exception as e:
                logger.warning(f"프레임 {idx + 1} 표정 분석 오류: {e}")
                expressions.append({"second": idx + 1, "expression": "오류", "score": 0.0})
        logger.info(f"표정 분석 완료: {len(expressions)}개 프레임 ({vid})")

        # 4. 최종 결과 전송
        final_result = {
            "recordingId": vid, "transcript": transcript,
            "analysisResult": {"segments": segment_intents, "expressions": expressions}
        }
        await producer.send_and_wait(
            ANALYSIS_RESULT_TOPIC,
            json.dumps(final_result, ensure_ascii=False).encode('utf-8')
        )
        logger.info(f"최종 분석 결과 전송 완료: {vid}")

    except Exception as e:
        logger.error(f"분석 파이프라인 오류 ({vid}): {e}", exc_info=True)
        err_msg = f"분석 중 서버 오류 발생: {e}"
        await producer.send_and_wait(
            ERROR_TOPIC,
            json.dumps({"answerAttemptUuid": vid, "error": err_msg}, ensure_ascii=False).encode('utf-8')
        )

# ==============================================================================
#                              DB 관련 함수
# ==============================================================================
def save_scraped_data_to_db(db_pool: pooling.MySQLConnectionPool, all_results: list) -> dict:
    """DB 커넥션 풀을 사용해 스크레이핑 결과를 저장합니다."""
    saved_counts = {"enterprises": 0, "recruits": 0}
    
    # with 문을 사용해 커넥션 획득 및 반납을 자동으로 처리합니다.
    with db_pool.get_connection() as conn:
        with conn.cursor(dictionary=True) as cursor:
            try:
                for result in all_results:
                    enterprise_name = result.get("기업명")
                    if not enterprise_name: continue

                    cursor.execute("SELECT enterprise_uuid FROM enterprise WHERE enterprise_name = %s", (enterprise_name,))
                    record = cursor.fetchone()
                    
                    if record:
                        enterprise_uuid = record['enterprise_uuid']
                    else:
                        enterprise_uuid = str(uuid.uuid4())
                        cursor.execute("INSERT INTO enterprise (enterprise_uuid, enterprise_name) VALUES (%s, %s)", (enterprise_uuid, enterprise_name))
                        saved_counts["enterprises"] += 1

                    for recruit in result.get("채용정보", []):
                        cursor.execute(
                            "SELECT 1 FROM recruit WHERE enterprise_uuid = %s AND position = %s AND category_sub = %s",
                            (enterprise_uuid, recruit.get("position"), recruit.get("category_sub"))
                        )
                        if cursor.fetchone(): continue
                        
                        recruit_uuid = str(uuid.uuid4())
                        cursor.execute(
                            "INSERT INTO recruit (recruit_uuid, enterprise_uuid, category_main, category_sub, position, task) VALUES (%s, %s, %s, %s, %s, %s)",
                            (recruit_uuid, enterprise_uuid, recruit.get("category_main"), recruit.get("category_sub"), recruit.get("position"), recruit.get("task"))
                        )
                        saved_counts["recruits"] += 1
                
                conn.commit()
                logger.info(f"DB 저장 완료: {saved_counts['enterprises']}개 기업, {saved_counts['recruits']}개 채용 공고 저장됨.")
            
            except Error as e:
                conn.rollback()
                logger.error(f"DB 작업 중 오류 발생, 롤백 수행: {e}", exc_info=True)
                raise  # 오류를 다시 발생시켜 상위 핸들러가 처리하도록 함
                
    return saved_counts

# ==============================================================================
#                      FastAPI 앱 생명주기 및 Kafka 컨슈머
# ==============================================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- 앱 시작 시 실행 ---
    # 1. DB 커넥션 풀 생성
    logger.info("DB 커넥션 풀을 생성합니다...")
    app.state.db_pool = mysql.connector.pooling.MySQLConnectionPool(pool_name="db_pool", pool_size=5, **DB_CONFIG)
    
    # 2. Kafka Producer/Consumer 생성 및 시작
    logger.info("Kafka Producer 및 Consumer를 시작합니다...")
    app.state.kafka_producer = AIOKafkaProducer(bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS)
    await app.state.kafka_producer.start()

    consumer = AIOKafkaConsumer(
        ANALYSIS_REQUEST_TOPIC, bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id='analysis-group', value_deserializer=lambda m: json.loads(m.decode('utf-8'))
    )
    await consumer.start()
    
    # 3. Kafka 메시지 수신을 위한 백그라운드 작업 시작
    async def consume():
        try:
            async for msg in consumer:
                logger.info(f"분석 요청 수신: {msg.value}")
                asyncio.create_task(process_analysis_request(msg.value, app.state.kafka_producer))
        finally:
            await consumer.stop()
            
    consumer_task = asyncio.create_task(consume())
    logger.info("분석 서비스가 성공적으로 시작되었습니다.")
    
    yield  # API 서비스 실행
    
    # --- 앱 종료 시 실행 ---
    logger.info("분석 서비스를 종료합니다...")
    consumer_task.cancel()
    try:
        await consumer_task
    except asyncio.CancelledError:
        logger.info("Kafka 컨슈머 태스크가 성공적으로 취소되었습니다.")
        
    if app.state.kafka_producer:
        await app.state.kafka_producer.stop()
        logger.info("Kafka 프로듀서가 종료되었습니다.")
    
    if app.state.db_pool:
        # 커넥션 풀은 명시적으로 닫는 메서드가 없으므로, 연결이 자연스럽게 종료되도록 둡니다.
        logger.info("DB 커넥션 풀 리소스가 해제됩니다.")


app = FastAPI(
    title="비디오 분석 API (v2, 성능 개선)",
    version="2.0",
    lifespan=lifespan
)

# ==============================================================================
#                                 API 엔드포인트
# ==============================================================================
@app.get("/health", summary="API 상태 확인")
async def health_check():
    """API 서버와 주요 컴포넌트(DB, Kafka)의 상태를 확인합니다."""
    try:
        # DB 풀에서 커넥션을 성공적으로 가져올 수 있는지 확인
        with app.state.db_pool.get_connection():
            db_status = "ok"
    except Exception as e:
        db_status = f"error: {e}"

    # Kafka 프로듀서가 연결되어 있는지 확인
    kafka_status = "ok" if app.state.kafka_producer._sender.sender_task is not None else "error"
    
    return {"status": "ok", "components": {"database_pool": db_status, "kafka_producer": kafka_status}}


@app.post("/api/v1/scrape-jobs", summary="채용 공고 스크레이핑 및 DB 저장 (비동기)")
async def run_full_scraping_process(request: Request):
    """
    스크레이핑 프로세스를 비동기적으로 실행하고 결과를 DB에 저장합니다.
    - 동기 함수들을 별도 스레드에서 실행하여 이벤트 루프를 막지 않습니다.
    """
    try:
        logger.info("스크레이핑 프로세스를 시작합니다.")
        
        # 동기 I/O 바운드 작업을 to_thread로 실행
        job_ids = await asyncio.to_thread(scrape_calendar_for_ids)
        if not job_ids:
            raise HTTPException(status_code=404, detail="스크레이핑할 채용 공고를 찾을 수 없습니다.")

        tasks = [asyncio.to_thread(scrape_recruit_details, job_id) for job_id in job_ids]
        all_results = await asyncio.gather(*tasks)
        all_results = [res for res in all_results if res] # None 값 제거
        
        logger.info(f"총 {len(all_results)}개 공고 정보 스크레이핑 완료. DB 저장을 시작합니다.")

        db_pool = request.app.state.db_pool
        # DB 저장 작업도 동기이므로 to_thread로 실행
        db_summary = await asyncio.to_thread(save_scraped_data_to_db, db_pool, all_results)
        
        return {
            "status": "success",
            "total_jobs_found": len(job_ids),
            "jobs_scraped_successfully": len(all_results),
            "db_summary": db_summary
        }
    except Exception as e:
        logger.error(f"스크레이핑 프로세스 중 오류 발생: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"서버 내부 오류 발생: {e}")