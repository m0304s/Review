import cv2
import io
from PIL import Image

async def extract_frames_per_second(video_path: str):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError(f"비디오 파일을 열 수 없습니다: {video_path}. 파일 경로 또는 권한을 확인해주세요.")

    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps == 0:
        raise ValueError("비디오의 FPS를 가져올 수 없습니다. 비디오가 손상되었을 수 있습니다.")

    frames = []
    current_second = -1

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        timestamp_ms = cap.get(cv2.CAP_PROP_POS_MSEC)
        current_frame_second = int(timestamp_ms / 1000)

        if current_frame_second > current_second:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(rgb_frame)

            img_byte_arr = io.BytesIO()
            pil_img.save(img_byte_arr, format='JPEG')
            frames.append(img_byte_arr.getvalue())
            current_second = current_frame_second

    cap.release()
    return frames
