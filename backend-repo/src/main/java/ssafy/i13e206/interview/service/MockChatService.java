package ssafy.i13e206.interview.service;

import org.springframework.stereotype.Service;

@Service
public class MockChatService {
    public String generateMockResponse(String prompt) {
        return """
                {
                  "questions": [
                    {
                      "id": "q_mock_1",
                      "type": "behavioral",
                      "question": "(Mock) 이전에 언급되지 않은 다른 팀 프로젝트에서 어려웠던 점은 무엇인가요?",
                      "intent": "새로운 문제 해결 사례 확인",
                      "category": "협업",
                      "difficulty": "medium",
                      "rationale": "다양한 상황에서의 대처 능력을 보기 위함",
                      "relatedSources": ["resume"],
                      "followUps": [
                        {
                          "id": "q_mock_1_f1",
                          "question": "그 어려움을 해결하기 위해 구체적으로 어떤 행동을 하셨나요?",
                          "intent": "행동 기반의 구체적인 사례 확인",
                          "rationale": "실제 행동 패턴을 파악하기 위함",
                          "relatedSources": ["resume"]
                        },
                        {
                          "id": "q_mock_1_f2",
                          "question": "그 경험을 통해 무엇을 배우셨나요?",
                          "intent": "경험을 통한 학습 및 성장 확인",
                          "rationale": "자기 성찰 능력을 파악하기 위함",
                          "relatedSources": ["resume"]
                        }
                      ]
                    }
                  ]
                }
                """;
    }
}
