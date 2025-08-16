import torch
import torch.nn as nn
from transformers import AutoImageProcessor
import timm
from PIL import Image
import io
import os

class ExpressionAnalyzer:
    def __init__(self, model_path: str = "models/emotion_model_swin_transformer.pth"):

        if not os.path.exists(model_path):
            raise FileNotFoundError(f"모델 파일 '{model_path}'을(를) 찾을 수 없습니다. 경로를 확인해주세요.")

        try:
            TIMM_MODEL_NAME = 'swin_base_patch4_window7_224'
            HF_MODEL_ID = 'microsoft/swin-base-patch4-window7-224'
            
            self.model = timm.create_model(TIMM_MODEL_NAME, pretrained=False)

            num_features = self.model.head.in_features
            self.num_labels = 7

            self.model.head = nn.Sequential(
                nn.Dropout(p=0.5),
                nn.Linear(num_features, self.num_labels)
            )
            
            state_dict = torch.load(model_path, map_location=torch.device('cpu'))
            
            new_state_dict = {}
            for k, v in state_dict.items():
                if k.startswith('module.'):
                    new_state_dict[k[7:]] = v
                else:
                    new_state_dict[k] = v

            self.model.load_state_dict(new_state_dict, strict=True)
            self.model.eval()

            self.image_processor = AutoImageProcessor.from_pretrained(HF_MODEL_ID)

            self.id2label = {
                0: "angry",
                1: "disgust",
                2: "fear",
                3: "happy",
                4: "neutral",
                5: "sad",
                6: "surprise"
            }

            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            self.model.to(self.device)
            print(f"모델 '{model_path}' 로드 완료. 사용 디바이스: {self.device}. 레이블: {self.id2label}")

        except Exception as e:
            print(f"모델 로드 중 오류 발생: {e}")
            print("올바른 Swin Transformer 기반의 얼굴 표정 분석 모델 (.pth)을 지정했는지 확인해주세요.")
            raise RuntimeError(f"표정 분석 모델 초기화 실패: {e}")

    def analyze_expression(self, image_data: bytes):
        """
        주어진 이미지 바이트 데이터의 얼굴 표정을 분석합니다.
        """
        try:
            image = Image.open(io.BytesIO(image_data)).convert("RGB")
            inputs = self.image_processor(images=image, return_tensors="pt")
            inputs = {k: v.to(self.device) for k, v in inputs.items()}

            with torch.no_grad():
                outputs = self.model(inputs['pixel_values'])

            logits = outputs.view(outputs.size(0), -1) 
            
            predicted_class_idx = logits.argmax(-1).item()
            score = torch.softmax(logits, dim=1)[0][predicted_class_idx].item()
            label = self.id2label.get(predicted_class_idx, "UNKNOWN")
            return {"expression": label, "score": score}

        except Exception as e:
            print(f"표정 분석 중 오류 발생: {e}")
            return {"expression": "ERROR", "score": 0.0, "message": str(e)}

try:
    expression_analyzer = ExpressionAnalyzer(model_path="models/emotion_model_swin_transformer.pth")
except RuntimeError as e:
    print(f"표정 분석 모델 초기화에 실패했습니다: {e}. FastAPI API는 정상적으로 작동하지 않을 수 있습니다.")
    expression_analyzer = None

if __name__ == "__main__":
    from PIL import Image, ImageDraw, ImageFont
    import numpy as np

    if expression_analyzer:
        img_size = (224, 224)
        img = Image.new('RGB', img_size, color = (73, 109, 137))
        d = ImageDraw.Draw(img)
        try:
            font = ImageFont.truetype("arial.ttf", 20)
        except IOError:
            font = ImageFont.load_default()
        d.text((10,10), "Test Image", fill=(255,255,0), font=font)
        d.text((10,40), "for Swin", fill=(255,0,255), font=font)

        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='PNG')
        img_bytes = img_byte_arr.getvalue()

        print("\n--- 단일 이미지 표정 분석 테스트 ---")
        result = expression_analyzer.analyze_expression(img_bytes)
        print(f"Image Test Result: {result}")
    else:
        print("모델이 로드되지 않아 테스트를 건너뜁니다.")
