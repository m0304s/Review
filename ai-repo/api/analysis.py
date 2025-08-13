import asyncio
import json
import logging
import cv2
import os
from aiokafka import AIOKafkaProducer
from deepface import DeepFace  # <<< 1. DeepFace import 방식을 수정합니다.

from config import LABEL_MAP, TORCH_DEVICE, TRANSCRIPT_TOPIC, ANALYSIS_RESULT_TOPIC, ERROR_TOPIC
from ml_models import whisper_model, tokenizer, kobert_model
from video_processor import extract_frames_per_second

logger = logging.getLogger(__name__)

def transcribe_audio_ko(path: str) -> dict:
    """stable-whisper를 사용해 오디오를 텍스트로 변환하고 세그먼트를 반환합니다."""
    try:
        # 2. .regroup() 오류를 방지하기 위해 로직을 수정합니다.
        result = whisper_model.transcribe(path, language="ko")

        # transcribe 결과가 regroup 메소드를 지원하는 객체일 경우에만 호출합니다.
        if hasattr(result, 'regroup'):
            result = result.regroup()
            # 객체에서 필요한 정보를 dict로 변환합니다.
            return {"text": result.text, "segments": [{"start": s.start, "end": s.end, "text": s.text.strip()} for s in result.segments]}
        
        # 만약 결과가 이미 dict 형태라면 그대로 반환합니다.
        elif isinstance(result, dict):
            return result
        
        # 예상치 못한 타입일 경우 에러 로그를 남깁니다.
        else:
            logger.error(f"Whisper가 예상치 못한 타입의 결과를 반환했습니다: {type(result)}")
            return {"text": "", "segments": []}

    except Exception as e:
        logger.error(f"음성 인식 중 오류 발생: {e}", exc_info=True)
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
                # 수정된 import 덕분에 이제 DeepFace.analyze 호출이 정상적으로 작동합니다.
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
                logger.warning(f"프레임 {idx + 1} 표정 분석 오류: {e}")
                expressions.append({"second": idx + 1, "expression": "감지 안됨", "score": 0.0})
        logger.info(f"표정 분석 완료: {len(expressions)}개 프레임 ({vid})")

        # --- 4. 최종 결과 전송 ---
        final_result = {"recordingId": vid, "transcript": transcript, "analysisResult": {"segments": segment_intents, "expressions": expressions}}
        await producer.send_and_wait(ANALYSIS_RESULT_TOPIC, json.dumps(final_result, ensure_ascii=False).encode('utf-8'))
        logger.info(f"최종 분석 결과 전송 완료: {vid}")

    except Exception as e:
        logger.error(f"분석 파이프라인 오류 ({vid}): {e}", exc_info=True)
        err_msg = f"분석 중 서버 오류 발생: {e}"
        await producer.send_and_wait(ERROR_TOPIC, json.dumps({"answerAttemptUuid": vid, "error": err_msg}, ensure_ascii=False).encode('utf-8'))