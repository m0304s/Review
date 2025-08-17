import logging
import uuid
import mysql.connector
from mysql.connector import pooling, Error
from config import DB_CONFIG
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

# --- DB 커넥션 풀 생성 ---
try:
    db_pool = mysql.connector.pooling.MySQLConnectionPool(pool_name="db_pool", pool_size=5, **DB_CONFIG)
    logger.info("DB 커넥션 풀 생성 완료.")
except Error as e:
    logger.error(f"DB 커넥션 풀 생성 실패: {e}")
    db_pool = None

def save_scraped_data_to_db(all_results: List[Dict[str, Any]]) -> Dict[str, int]:
    """DB 커넥션 풀을 사용해 스크레이핑 결과를 저장합니다."""
    if not db_pool:
        raise ConnectionError("DB 커넥션 풀이 초기화되지 않았습니다.")

    saved_counts = {"enterprises": 0, "recruits": 0}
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
                raise
    return saved_counts