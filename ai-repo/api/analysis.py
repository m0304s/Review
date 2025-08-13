import asyncio
import json
import logging
import cv2
import os
import torch
from aiokafka import AIOKafkaProducer
from deepface import DeepFace

from config import LABEL_MAP, TORCH_DEVICE, TRANSCRIPT_TOPIC, ANALYSIS_RESULT_TOPIC, ERROR_TOPIC
from ml_models import whisper_model, tokenizer, kobert_model
from video_processor import extract_frames_per_second

logger = logging.getLogger(__name__)

def transcribe_audio_ko(path: str) -> dict:
    """Uses stable-whisper to convert audio to text and return segments."""
    try:
        # To handle difficult audio (like silence), we provide more stability options.
        # The 'temperature' tuple gives the model fallback options if it runs into instability.
        transcribe_options = {
            "language": "ko",
            "fp16": False,
            "temperature": (0.0, 0.2, 0.4, 0.6, 0.8, 1.0), # <<< Add temperature options for stability
            "condition_on_previous_text": True,
        }
        result_dict = whisper_model.transcribe(path, **transcribe_options)
        return result_dict
    except Exception as e:
        logger.error(f"An error occurred during voice recognition: {e}", exc_info=True)
        return {"text": "", "segments": []}

def predict_intent(text: str) -> str:
    """Uses the KoBERT model to predict the intent of the text."""
    if not text or not text.strip(): return "Cannot Analyze"
    inputs = tokenizer(text, return_tensors="pt", max_length=128, padding="max_length", truncation=True)
    inputs = {k: v.to(TORCH_DEVICE) for k, v in inputs.items()}
    with torch.no_grad():
        logits = kobert_model(**inputs).logits
    idx = torch.argmax(logits, dim=1).item()
    return LABEL_MAP.get(idx, f"Unknown({idx})")

async def process_analysis_request(request_data: dict, producer: AIOKafkaProducer):
    """Receives Kafka messages, performs video analysis, and sends the results back to Kafka."""
    vid = request_data.get("answerAttemptUuid")
    path = request_data.get("videoPath")
    logger.info(f"Analysis started: id={vid}, path={path}")

    try:
        if not path or not os.path.exists(path): raise FileNotFoundError(f"File not found: {path}")

        # --- 1. Voice Recognition ---
        whisper_result = await asyncio.to_thread(transcribe_audio_ko, path)
        transcript = whisper_result.get("text", "").strip()
        await producer.send_and_wait(TRANSCRIPT_TOPIC, json.dumps({"answerAttemptUuid": vid, "transcript": transcript}, ensure_ascii=False).encode())
        logger.info(f"Voice recognition complete: {vid}")

        # --- 2. Intent Analysis ---
        segment_intents = [
            {**seg, "intent": await asyncio.to_thread(predict_intent, seg.get("text"))}
            for seg in whisper_result.get("segments", []) if seg.get("text")
        ]
        logger.info(f"Intent analysis complete: {len(segment_intents)} sentences ({vid})")

        # --- 3. Facial Expression Analysis (using DeepFace) ---
        expressions = []
        frames = await extract_frames_per_second(path)
        for idx, frame_array in enumerate(frames):
            try:
                # DeepFace.analyze can directly process NumPy arrays in BGR format.
                analysis_results = await asyncio.to_thread(
                    DeepFace.analyze,
                    img_path=frame_array,
                    actions=['emotion'],
                    enforce_detection=False
                )
                sample = analysis_results[0]
                dominant_emotion = sample.get("dominant_emotion", "Not Detected")
                score = sample.get("emotion", {}).get(dominant_emotion, 0.0)

                expressions.append({"second": idx + 1, "expression": dominant_emotion, "score": float(score)})
            except Exception as e:
                logger.warning(f"Error during facial expression analysis on frame {idx + 1}: {e}")
                expressions.append({"second": idx + 1, "expression": "Not Detected", "score": 0.0})
        logger.info(f"Facial expression analysis complete: {len(expressions)} frames ({vid})")

        # --- 4. Send Final Result ---
        final_result = {"recordingId": vid, "transcript": transcript, "analysisResult": {"segments": segment_intents, "expressions": expressions}}
        await producer.send_and_wait(ANALYSIS_RESULT_TOPIC, json.dumps(final_result, ensure_ascii=False).encode('utf-8'))
        logger.info(f"Final analysis result sent: {vid}")

    except Exception as e:
        logger.error(f"Error in analysis pipeline ({vid}): {e}", exc_info=True)
        err_msg = f"A server error occurred during analysis: {e}"
        await producer.send_and_wait(ERROR_TOPIC, json.dumps({"answerAttemptUuid": vid, "error": err_msg}, ensure_ascii=False).encode('utf-8'))