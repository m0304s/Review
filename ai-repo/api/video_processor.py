# video_processor.py
import cv2
import numpy as np

async def extract_frames_per_second(video_path: str):
    """
    영상에서 1초마다 한 프레임씩 추출하여 NumPy 배열 리스트로 반환합니다.
    """
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise IOError("비디오 파일을 열 수 없습니다.")

    fps = cap.get(cv2.CAP_PROP_FPS)
    frames_to_extract = []
    
    frame_count = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_count % round(fps) == 0:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            frames_to_extract.append(rgb_frame)

        frame_count += 1
    
    cap.release()
    return frames_to_extract