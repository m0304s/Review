import asyncio
import json
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer

from config import KAFKA_BOOTSTRAP_SERVERS, ANALYSIS_REQUEST_TOPIC
from database import db_pool, save_scraped_data_to_db
from scraper import scrape_calendar_for_ids, scrape_recruit_details
from analysis import process_analysis_request
from ml_models import expression_analyzer

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- 앱 시작 시 실행 ---
    logger.info("Kafka Producer 및 Consumer 시작...")
    app.state.kafka_producer = AIOKafkaProducer(bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS)
    await app.state.kafka_producer.start()

    consumer = AIOKafkaConsumer(
        ANALYSIS_REQUEST_TOPIC,
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id='analysis-group',
        value_deserializer=lambda m: json.loads(m.decode('utf-8'))
    )
    await consumer.start()

    async def consume_messages():
        try:
            async for msg in consumer:
                logger.info(f"분석 요청 수신: {msg.value}")
                asyncio.create_task(process_analysis_request(msg.value, app.state.kafka_producer))
        finally:
            await consumer.stop()

    consumer_task = asyncio.create_task(consume_messages())
    logger.info("분석 서비스가 성공적으로 시작되었습니다.")

    yield # API 서비스 실행

    # --- 앱 종료 시 실행 ---
    logger.info("분석 서비스 종료 시작...")
    consumer_task.cancel()
    try:
        await consumer_task
    except asyncio.CancelledError:
        logger.info("Kafka 컨슈머 태스크가 성공적으로 취소되었습니다.")
    
    await app.state.kafka_producer.stop()
    logger.info("Kafka 프로듀서가 종료되었습니다.")
    if db_pool:
        # FastAPI 종료 시 DB 풀이 자동으로 정리되지만, 명시적 로깅
        logger.info("DB 커넥션 풀 리소스가 해제됩니다.")

app = FastAPI(title="비디오 분석 API", version="3.0", lifespan=lifespan)

@app.get("/health", summary="API 상태 확인")
async def health_check(request: Request):
    """API 서버와 주요 컴포넌트의 상태를 확인합니다."""
    db_status = "ok" if db_pool and db_pool.is_connected() else "error"
    kafka_status = "ok" if hasattr(request.app.state, 'kafka_producer') and request.app.state.kafka_producer._sender.sender_task is not None else "error"
    expression_model_status = "ok" if expression_analyzer is not None else "error"
    return {
        "status": "ok",
        "components": {
            "database_pool": db_status,
            "kafka_producer": kafka_status,
            "expression_model": expression_model_status
        }
    }

@app.post("/api/v1/scrape-jobs", summary="채용 공고 스크레이핑 및 DB 저장 (비동기)")
async def run_full_scraping_process():
    """스크레이핑 프로세스를 비동기적으로 실행하고 결과를 DB에 저장합니다."""
    try:
        logger.info("스크레이핑 프로세스 시작...")
        job_ids = await asyncio.to_thread(scrape_calendar_for_ids)
        if not job_ids:
            raise HTTPException(status_code=404, detail="스크레이핑할 채용 공고를 찾을 수 없습니다.")
        
        tasks = [asyncio.to_thread(scrape_recruit_details, job_id) for job_id in job_ids]
        all_results = await asyncio.gather(*tasks)
        all_results = [res for res in all_results if res]
        
        logger.info(f"총 {len(all_results)}개 공고 정보 스크레이핑 완료. DB 저장 시작...")
        db_summary = await asyncio.to_thread(save_scraped_data_to_db, all_results)
        
        return {
            "status": "success",
            "total_jobs_found": len(job_ids),
            "jobs_scraped_successfully": len(all_results),
            "db_summary": db_summary
        }
    except Exception as e:
        logger.error(f"스크레이핑 프로세스 중 오류 발생: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"서버 내부 오류 발생: {e}")