# video_processor.py
import cv2
import numpy as np

async def extract_frames_per_second(video_path: str):
    """
    영상에서 1초마다 한 프레임씩 추출하여 BGR NumPy 배열 리스트로 반환합니다.
    """
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise IOError("비디오 파일을 열 수 없습니다.")

    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps == 0:
        fps = 30  # 기본값 설정

    frames_to_extract = []
    frame_count = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_count % round(fps) == 0:
            # DeepFace는 BGR 포맷을 사용하므로 색상 변환이 필요 없습니다.
            frames_to_extract.append(frame)

        frame_count += 1
    
    cap.release()
    return frames_to_extract