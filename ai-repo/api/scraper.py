import time
import logging
from typing import List, Dict, Any
import json
import os
import httpx
import re # 정규표현식 라이브러리 추가

from fastapi import HTTPException
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("scraping_api.scraper")


def scrape_calendar_for_ids() -> List[str]:
    """
    자소설닷컴 채용 달력 페이지에서 모든 공고의 ID를 크롤링
    """
    url = "https://jasoseol.com/calendar"
    logger.info(f"채용 달력 페이지에서 공고 ID 목록을 가져옵니다 : {url}")

    options = Options()
    options.add_argument('--headless')
    options.add_argument('--disable-gpu')
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")

    driver = None
    try:
        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=options)
        
        driver.get(url)
        time.sleep(3)

        soup = BeautifulSoup(driver.page_source, "html.parser")
        link_tags = soup.select("a.company")
        
        job_ids = []
        for tag in link_tags:
            href = tag.get("href")
            if href and "/recruit/" in href:
                job_id = href.split("/")[-1]
                if job_id.isdigit():
                    job_ids.append(job_id)
        
        unique_ids = list(set(job_ids))
        logger.info(f"총 {len(unique_ids)}개의 고유한 채용 공고 ID를 찾았습니다.")
        return unique_ids

    except Exception as e:
        logger.error(f"채용 달력 페이지를 스크레이핑하는 데 실패했습니다: {e}")
        raise HTTPException(status_code=503, detail="자소설닷컴 서버에 접속하거나 페이지를 분석하는 중 오류가 발생했습니다.")
    finally:
        if driver:
            driver.quit()


def recursively_clean_spaces(data: Any) -> Any:
    """
    딕셔너리나 리스트를 재귀적으로 순회하며 모든 문자열 값에서 모든 공백을 제거합니다.
    """
    if isinstance(data, dict):
        return {k: recursively_clean_spaces(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [recursively_clean_spaces(elem) for elem in data]
    elif isinstance(data, str):
        # 정규표현식을 사용하여 모든 종류의 공백(스페이스, 탭, 줄바꿈 등)을 제거합니다.
        return re.sub(r'\s+', '', data)
    else:
        return data


def extract_data_with_gemini(html_content: str) -> Dict[str, Any]:
    """
    Gemini API를 사용하여 HTML에서 채용 공고 정보를 요약하고 JSON 형식으로 추출
    """
    logger.info("Gemini API로 데이터 요약 및 추출 시작...")
    soup = BeautifulSoup(html_content, 'html.parser')
    main_content_text = ' '.join(soup.body.get_text(separator=' ', strip=True)) if soup.body else ''

    prompt = f"""
    당신은 채용 공고를 분석하고 미리 정의된 분류에 따라 정보를 구조화하는 HR 전문가입니다.
    다음 채용 공고 텍스트 내용에서 핵심 정보를 단일 JSON 객체로 추출해 주세요.

    **매우 중요한 지침:**
    - **규칙 #1:** 추출된 모든 문자열 값은 불필요한 내부 공백 없이 깔끔해야 합니다. 예를 들어, "리 멤 버 앤 컴 퍼 니"는 "리멤버앤컴퍼니"로 수정되어야 합니다.
    - **규칙 #2:** 한글 각 글자 사이에 공백을 추가하지 마세요. "차 량"은 잘못된 표기이며, "차량"이 올바른 표기입니다. 이 규칙은 모든 필드에 적용됩니다. 모든 텍스트가 자연스럽게 이어지도록 하세요.
    - **규칙 #3:** 리맴버앤컴퍼니 라는 회사는 자소설닷컴 서비스를 제공하는 회사입니다. 공고를 분석할때 "리맴버앤컴퍼니" 회사 이름은 고려하지 마세요.
    - **규칙 #4:** 기업명과 직무명은 풀네임으로 작성하세요. 예를 들어, "전북특별자치도청"에 대한 이름을 "전북특별자치도"로 수정하는 것은 잘못된 것입니다.

    **출력 객체 구조:**
    최종 결과물은 "기업명"과 "채용정보"라는 두 개의 기본 키를 가진 단일 JSON 객체여야 합니다.
    1.  **기업명**: 회사 이름을 추출합니다. 단일 문자열이어야 합니다.
    2.  **채용정보**: JSON 배열이어야 합니다. 하나의 채용 공고 페이지에 여러 직무가 포함될 수 있습니다. 이 배열 안에 발견된 각 개별 직무에 대해 별도의 JSON 객체를 생성하세요.

    **"채용정보" 배열 내부의 각 객체 구조:**
    - "category_main": 직무를 다음 중 하나로 분류하세요: ["경영·사무", "마케팅·광고·홍보", "무역·유통", "IT·인터넷", "생산·제조", "영업·고객상담", "건설", "금융", "연구개발·설계", "디자인", "미디어", "전문·특수직"]
    - "category_sub": 주 카테고리를 기반으로 다음 하위 카테고리 중 하나로 직무를 분류하세요.
    - "position": 공고에 명시된 구체적인 직무명입니다.
    - "task": 직무 설명을 포함하여 직무(하는 일)에 대한 간결한 한국어 요약입니다.

    **참고용 하위 카테고리 목록:**
    ["기획·전략·경영", "인사·노무·교육", "재무·세무·IR", "경리·회계·결산", "일반사무·총무·비서", "법무", "마케팅·광고·홍보", "유통·물류·재고", "무역·해외영업", "구매·자재", "운전·운송", "상품기획·MD", "QA", "앱개발", "웹개발", "데이터엔지니어·분석·DBA", "시스템프로그래머", "응용프로그래머", "네트워크·보안·운영", "빅데이터·AI(인공지능)", "게임개발", "HW·임베디드", "SW·솔루션·ERP", "서비스기획·PM", "생산관리·공정관리·품질관리", "안전·환경관리", "생산·제조·설비·조립", "설치·정비·AS·시공·공무", "제품·서비스영업", "IT·솔루션·기술영업", "B2B영업·법인영업", "영업관리·지원·기획", "아웃바운드", "인바운드", "고객응대·CS", "금융·보험영업", "현장·시공·감리·공무", "안전·품질·관리", "전기·통신", "기계·설비·화학", "토목·조경·도시", "건축·설계·인테리어", "환경·플랜트", "부동산·영업·견적", "증권·투자", "외환·펀드·자산운용", "보험계리사·손해사정", "채권·심사", "은행원", "애널리스트", "자동차·기계", "화학·에너지·환경", "바이오·제약·식품", "기계설계·CAD·CAM", "전기·전자·제어", "반도체·디스플레이", "통신기술·네트워크 구축", "금속·철강", "조선·항공·우주", "인문·사회과학", "광고·시각디자인", "제품·산업디자인", "건축·인테리어디자인", "의류·패션·잡화디자인", "UI·UX디자인", "연출·제작·PD·작가", "음악·영상·사진", "아나운서·리포터·성우·기자", "무대·스탭·오퍼레이터", "연예·엔터테인먼트", "인쇄·출판·편집", "리서치·시장조사", "외국어·번역·통역", "법률·특허·상표", "회계·세무·CPA·CFA", "보안·경비·경호", "보건·의료", "초중고 교사", "교육개발·기획", "외국어·자격증·기술강사", "사회복지·요양보호·자원봉사", "승무원·숙박·여행 서비스", "음식서비스"]

    **채용 공고 텍스트:**
    ```text
    {main_content_text[:15000]}
    ```
    """

    schema = {
        "type": "OBJECT",
        "properties": {
            "기업명": {"type": "STRING", "description": "회사 이름"},
            "채용정보": {
                "type": "ARRAY",
                "description": "페이지에서 발견된 모든 채용 직무 목록 (상세 분류 포함)",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "category_main": {
                            "type": "STRING",
                            "description": "채용 직무의 중분류",
                            "enum": ["경영·사무", "마케팅·광고·홍보", "무역·유통", "IT·인터넷", "생산·제조", "영업·고객상담", "건설", "금융", "연구개발·설계", "디자인", "미디어", "전문·특수직"]
                        },
                        "category_sub": {
                            "type": "STRING",
                            "description": "채용 직무의 소분류"
                        },
                        "position": {
                            "type": "STRING",
                            "description": "채용 공고에 명시된 구체적인 직무 이름"
                        },
                        "task": {
                            "type": "STRING",
                            "description": "해당 직무의 역할, 자격요건, 우대사항 등을 한국어로 요약한 내용입니다. 만약 본문에 내용이 없다면, 해당 직무의 일반적인 역할을 기술합니다."
                        }
                    },
                    "required": ["category_main", "category_sub", "position", "task"]
                }
            }
        },
        "required": ["기업명", "채용정보"]
    }


    payload = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": schema
        }
    }
    
    apiKey = os.getenv("GMS_KEY")
    if not apiKey:
        logger.warning("GMS_KEY 환경 변수가 설정되지 않았습니다. API 호출에 실패할 수 있습니다.")

    apiUrl = f"https://gms.ssafy.io/gmsapi/generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key={apiKey}"

    try:
        with httpx.Client() as client:
            logger.info(f"Gemini API 요청 전송: {apiUrl}")
            response = client.post(apiUrl, json=payload, timeout=120.0)
            logger.info(f"Gemini API 응답 수신. 상태 코드: {response.status_code}")
            
            response.raise_for_status()
            result = response.json()

            if (result.get('candidates') and result['candidates'][0].get('content') and
                    result['candidates'][0]['content'].get('parts')):
                extracted_json_str = result['candidates'][0]['content']['parts'][0]['text']
                extracted_data = json.loads(extracted_json_str)

                # --- START: 후처리 로직 추가 ---
                # API 응답 결과에 포함된 모든 불필요한 공백을 제거합니다.
                cleaned_data = recursively_clean_spaces(extracted_data)
                logger.info(f"Gemini API로 데이터 요약 및 추출 성공 : {cleaned_data}")
                return cleaned_data # 정리된 데이터를 반환
                # --- END: 후처리 로직 추가 ---
            else:
                logger.error(f"Gemini API 응답 형식이 올바르지 않습니다: {result}")
                return {}
    except httpx.RequestError as e:
        logger.error(f"Gemini API 요청 중 네트워크 오류 발생: {e}")
        raise HTTPException(status_code=504, detail="Gemini API 서버에 연결할 수 없습니다.")
    except json.JSONDecodeError as e:
        logger.error(f"Gemini API 응답을 JSON으로 파싱하는 데 실패했습니다: {e}")
        logger.error(f"파싱 실패한 원본 응답: {response.text}")
        return {}
    except Exception as e:
        logger.error(f"Gemini API 호출 또는 응답 처리 중 오류 발생: {e}", exc_info=True)
        return {}


def scrape_recruit_details(job_id: str) -> Dict[str, Any]:
    """
    주어진 공고 ID의 상세 정보를 스크레이핑하고 Gemini API로 요약/파싱합니다.
    """
    url = f'https://jasoseol.com/recruit/{job_id}'
    logger.info(f"상세 정보 스크레이핑 시작: {url}")

    options = Options()
    options.add_argument('--headless')
    options.add_argument('--disable-gpu')
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")

    driver = None
    try:
        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=options)
        
        driver.get(url)
        time.sleep(3)

        html_content = driver.page_source
        
        soup = BeautifulSoup(html_content, 'html.parser')
        if soup.select_one(".recruit-404"):
            logger.warning(f"ID({job_id})에 해당하는 채용 공고를 찾을 수 없습니다.")
            return {}

        summarized_data = extract_data_with_gemini(html_content)

        if not summarized_data:
            logger.warning(f"Gemini API가 ID({job_id})에 대한 데이터를 추출하지 못했습니다.")
            return {}
        summarized_data["jobId"] = job_id
        summarized_data["sourceUrl"] = url
        
        return summarized_data

    except Exception as e:
        logger.error(f"상세 정보 스크레이핑 중 오류 발생 (ID: {job_id}): {e}", exc_info=True)
        return {}
    finally:
        if driver:
            driver.quit()
