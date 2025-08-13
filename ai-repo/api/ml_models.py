import logging
import os
import stable_whisper
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from expression_model import ExpressionAnalyzer
from config import (
    TORCH_DEVICE,
    WHISPER_MODEL_NAME,
    KOBERT_MODEL_DIR,
    EXPRESSION_MODEL_PATH,
)

logger = logging.getLogger(__name__)

# --- Whisper 모델 로딩 ---
logger.info(f"Whisper 모델 '{WHISPER_MODEL_NAME}' 로딩 시작...")
whisper_model = stable_whisper.load_model(WHISPER_MODEL_NAME, device=TORCH_DEVICE)
logger.info("Whisper 모델 로딩 완료.")

# --- KoBERT 모델 로딩 ---
logger.info(f"KoBERT 모델 '{KOBERT_MODEL_DIR}' 로딩 시작...")
use_local_files = os.path.isdir(KOBERT_MODEL_DIR)
if not use_local_files:
    logger.warning(f"로컬 경로를 찾을 수 없어 HuggingFace Hub에서 '{KOBERT_MODEL_DIR}' 모델을 다운로드합니다.")
tokenizer = AutoTokenizer.from_pretrained(KOBERT_MODEL_DIR, local_files_only=use_local_files)
kobert_model = AutoModelForSequenceClassification.from_pretrained(KOBERT_MODEL_DIR, local_files_only=use_local_files).to(TORCH_DEVICE).eval()
logger.info("KoBERT 모델 로딩 완료.")

# --- 표정 분석 모델 로딩 ---
try:
    expression_analyzer = ExpressionAnalyzer(model_path=EXPRESSION_MODEL_PATH)
except Exception as e:
    logger.error(f"표정 분석 모델 로드 실패: {e}")
    expression_analyzer = None