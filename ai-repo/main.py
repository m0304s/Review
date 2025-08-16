from fastapi import FastAPI, Request, BackgroundTasks, HTTPException
import requests
import os
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
app = FastAPI(title="AI 면접 분석 서버")

OPENVIDU_URL = os.getenv("OPENVIDU_URL", "https://i13e206.p.ssafy.io:8442/")
OPENVIDU_SECRET = os.getenv("OPENVIDU_SECRET", "i13e206")


def analyze_recording_task(recording_id: str):
    """
    백그라운드에서 녹화 파일을 다운로드하고 AI 분석을 수행합니다.
    """
    logging.info(f"백그라운드 분석 시작: 녹화 ID - {recording_id}")
    
    # 1. 오픈비두 서버에서 녹화 파일 다운로드
    recording_url = f"{OPENVIDU_URL}openvidu/recordings/{recording_id}/{recording_id}.mp4"
    video_path = f"./recordings/{recording_id}.mp4"
    os.makedirs("./recordings", exist_ok=True)
    
    try:
        response = requests.get(
            recording_url,
            auth=("OPENVIDUAPP", OPENVIDU_SECRET),
            verify=False # 로컬/개발 환경용 설정
        )
        response.raise_for_status()
        
        with open(video_path, 'wb') as f:
            f.write(response.content)
        logging.info(f"✅ 녹화 파일 다운로드 완료: {video_path}")
    
    except requests.exceptions.RequestException as e:
        logging.error(f"❌ 오류: 녹화 파일 다운로드 실패 - {e}")
        return

    # 2. 다운로드된 영상으로 AI 분석 실행
    try:
        logging.info(f"--- AI 분석 시작: {recording_id} ---")
        
        # TODO: 여기에 실제 AI 분석 함수를 호출합니다.
        # 예: transcript = analyze_audio_from_file(video_path)
        # logging.info(f"음성 분석 결과: {transcript}")
        
        # 분석 결과를 데이터베이스에 저장하는 로직
        # db.save_analysis(recording_id, transcript)
        
        logging.info(f"✅ 분석 완료: 녹화 ID - {recording_id}")

    except Exception as e:
        logging.error(f"❌ 오류: AI 분석 중 문제가 발생했습니다 - {e}")
    
    finally:
        # 분석이 끝난 후 다운로드한 녹화 파일 삭제
        if os.path.exists(video_path):
            os.remove(video_path)

# --- 3. 오픈비두 웹훅(Webhook)을 받을 API 엔드포인트 ---
@app.post("/api/webhook/recording-status")
async def recording_webhook(request: Request, background_tasks: BackgroundTasks):
    """
    오픈비두로부터 'recordingStatusChanged' 웹훅을 받습니다.
    """
    try:
        data = await request.json()
        logging.info(f"웹훅 수신: {data}")
        
        if data.get("status") == "stopped" and data.get("hasVideo"):
            recording_id = data.get("id")
            
            # AI 분석을 백그라운드 작업으로 넘깁니다.
            background_tasks.add_task(analyze_recording_task, recording_id)
            
            logging.info(f"'{recording_id}'에 대한 백그라운드 분석 작업을 시작합니다.")
            return {"status": "processing_started"}
            
        return {"status": "ignored"}
        
    except Exception as e:
        logging.error(f"웹훅 처리 중 오류: {e}")
        raise HTTPException(status_code=400, detail="잘못된 요청 형식입니다.")

@app.get("/")
def read_root():
    return {"message": "AI 분석 API 서버가 정상적으로 실행 중입니다."}