import asyncio
import json
import logging
import cv2
import os
import torch
import numpy as np
from aiokafka import AIOKafkaProducer
from deepface import DeepFace

from config import LABEL_MAP, TORCH_DEVICE, TRANSCRIPT_TOPIC, ANALYSIS_RESULT_TOPIC, ERROR_TOPIC
from ml_models import whisper_model, tokenizer, kobert_model
from video_processor import extract_frames_per_second

logger = logging.getLogger(__name__)

# NumPy 타입을 JSON으로 변환하기 위한 커스텀 인코더 클래스
class NumpyEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, np.integer):
            return int(obj)
        if isinstance(obj, np.floating):
            return float(obj)
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super(NumpyEncoder, self).default(obj)

def transcribe_audio_ko(path: str) -> dict:
    """stable-whisper를 사용해 오디오를 텍스트로 변환하고 세그먼트를 반환합니다."""
    try:
        # 안정성 향상을 위해 다양한 옵션을 제공합니다.
        # 'temperature' 튜플은 모델이 불안정한 상황에 처했을 때 사용할 대체 옵션입니다.
        transcribe_options = {
            "language": "ko",
            "fp16": False,
            "temperature": (0.0, 0.2, 0.4, 0.6, 0.8, 1.0),
            "condition_on_previous_text": True,
        }
        result_dict = whisper_model.transcribe(path, **transcribe_options)
        return result_dict
    except Exception as e:
        logger.error(f"음성 인식 중 오류가 발생했습니다: {e}", exc_info=True)
        return {"text": "", "segments": []}

def predict_intent(text: str) -> str:
    """KoBERT 모델을 사용하여 텍스트의 의도를 예측합니다."""
    if not text or not text.strip(): return "분석 불가"
    inputs = tokenizer(text, return_tensors="pt", max_length=128, padding="max_length", truncation=True)
    inputs = {k: v.to(TORCH_DEVICE) for k, v in inputs.items()}
    with torch.no_grad():
        logits = kobert_model(**inputs).logits
    idx = torch.argmax(logits, dim=1).item()
    return LABEL_MAP.get(idx, f"알 수 없음({idx})")

async def process_analysis_request(request_data: dict, producer: AIOKafkaProducer):
    """Kafka 메시지를 받아 영상 분석을 수행하고 결과를 다시 Kafka로 전송합니다."""
    vid = request_data.get("answerAttemptUuid")
    path = request_data.get("videoPath")
    logger.info(f"분석 시작: id={vid}, path={path}")

    try:
        if not path or not os.path.exists(path): raise FileNotFoundError(f"파일을 찾을 수 없습니다: {path}")

        # --- 1. 음성 인식 ---
        whisper_result = await asyncio.to_thread(transcribe_audio_ko, path)
        transcript = whisper_result.get("text", "").strip()
        await producer.send_and_wait(TRANSCRIPT_TOPIC, json.dumps({"answerAttemptUuid": vid, "transcript": transcript}, ensure_ascii=False).encode())
        logger.info(f"음성 인식 완료: {vid}")

        # --- 2. 의도 분석 ---
        segment_intents = [
            {**seg, "intent": await asyncio.to_thread(predict_intent, seg.get("text"))}
            for seg in whisper_result.get("segments", []) if seg.get("text")
        ]
        logger.info(f"의도 분석 완료: {len(segment_intents)}개 문장 ({vid})")

        # --- 3. 표정 분석 (DeepFace 사용) ---
        expressions = []
        frames = await extract_frames_per_second(path)
        for idx, frame_array in enumerate(frames):
            try:
                # DeepFace.analyze는 BGR 포맷의 NumPy 배열을 직접 처리할 수 있습니다.
                analysis_results = await asyncio.to_thread(
                    DeepFace.analyze,
                    img_path=frame_array,
                    actions=['emotion'],
                    enforce_detection=False
                )
                sample = analysis_results[0]
                dominant_emotion = sample.get("dominant_emotion", "감지 안됨")
                score = sample.get("emotion", {}).get(dominant_emotion, 0.0)

                expressions.append({"second": idx + 1, "expression": dominant_emotion, "score": float(score)})
            except Exception as e:
                logger.warning(f"프레임 {idx + 1} 표정 분석 중 오류 발생: {e}")
                expressions.append({"second": idx + 1, "expression": "감지 안됨", "score": 0.0})
        logger.info(f"표정 분석 완료: {len(expressions)}개 프레임 ({vid})")

        # --- 4. 최종 결과 전송 ---
        final_result = {"recordingId": vid, "transcript": transcript, "analysisResult": {"segments": segment_intents, "expressions": expressions}}
        
        # json.dumps에 커스텀 인코더(cls=NumpyEncoder)를 적용합니다.
        json_payload = json.dumps(final_result, ensure_ascii=False, cls=NumpyEncoder).encode('utf-8')
        
        await producer.send_and_wait(ANALYSIS_RESULT_TOPIC, json_payload)
        logger.info(f"최종 분석 결과 전송 완료: {vid}")

    except Exception as e:
        logger.error(f"분석 파이프라인 오류 ({vid}): {e}", exc_info=True)
        err_msg = f"분석 중 서버 오류가 발생했습니다: {e}"
        await producer.send_and_wait(ERROR_TOPIC, json.dumps({"answerAttemptUuid": vid, "error": err_msg}, ensure_ascii=False).encode('utf-8'))