package ssafy.i13e206.gpt.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@Profile("!prod") // production이 아닐 때만 활성화
public class MockChatService {
    
    public String generateMockResponse(String prompt) {
        log.info("🤖 Mock AI 응답 생성 중... 프롬프트 길이: {}", prompt.length());
        log.info("📝 프롬프트 내용 미리보기: {}...", prompt.substring(0, Math.min(100, prompt.length())));
        
        // 프롬프트 분석하여 적절한 Mock 응답 생성
        if (prompt.contains("면접 질문") || prompt.contains("interview") || 
            prompt.contains("질문 생성") || prompt.contains("면접관")) {
            log.info("✅ 면접 질문 생성 요청으로 감지, Mock 질문 반환");
            return generateMockInterviewQuestions();
        }
        
        log.info("ℹ️ 일반 채팅 요청으로 감지");
        return "Mock AI 응답: 안녕하세요! 이것은 테스트용 응답입니다.";
    }
    
    private String generateMockInterviewQuestions() {
        return """
        {
          "questions": [
            {
              "id": "q1",
              "type": "technical",
              "question": "Spring Boot와 Spring Framework의 차이점에 대해 설명해주세요.",
              "category": "기술",
              "difficulty": "medium"
            },
            {
              "id": "q2",
              "type": "behavioral",
              "question": "팀 프로젝트에서 갈등이 발생했을 때 어떻게 해결하셨나요?",
              "category": "인성",
              "difficulty": "medium"
            },
            {
              "id": "q3",
              "type": "technical",
              "question": "RESTful API 설계 원칙에 대해 설명해주세요.",
              "category": "기술",
              "difficulty": "medium"
            },
            {
              "id": "q4",
              "type": "company",
              "question": "우리 회사에 지원한 이유는 무엇인가요?",
              "category": "회사",
              "difficulty": "easy"
            },
            {
              "id": "q5",
              "type": "technical",
              "question": "데이터베이스 인덱스의 동작 원리와 장단점을 설명해주세요.",
              "category": "기술",
              "difficulty": "hard"
            }
          ]
        }
        """;
    }
} 