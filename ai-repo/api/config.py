import logging
import os
import torch

# --- 로깅 설정 ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

# --- 기본 설정 ---
TORCH_DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# --- DB 설정 ---
DB_CONFIG = {
    'host': os.getenv("DB_HOST", "localhost"),
    'user': os.getenv("DB_USER", "root"),
    'password': os.getenv("DB_PASSWORD", "ssafy"),
    'database': os.getenv("DB_NAME", "ssafy-project"),
    'port': int(os.getenv("DB_PORT", 3306)),
}

# --- Kafka 설정 ---
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
ANALYSIS_REQUEST_TOPIC = "analysis-request-topic"
ANALYSIS_RESULT_TOPIC = "analysis-result-topic"
TRANSCRIPT_TOPIC = "transcript-topic"
ERROR_TOPIC = "analysis-error-topic"

# --- 모델 설정 ---
WHISPER_MODEL_NAME = "small"
KOBERT_MODEL_DIR = "/app/models/kobert"
EXPRESSION_MODEL_PATH = "models/emotion_model_swin_transformer.pth"

# --- KoBERT 레이블 맵 ---
LABEL_MAP = {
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