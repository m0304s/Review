package ssafy.i13e206.gpt.dto;

import lombok.Data;
import java.util.List;

@Data
public class InterviewQuestionResponse {
    private String interviewSetUuid;
    private String companyName;
    private String position;
    private List<Question> questions;
    private String generationMethod; // rag, simple
    private Long processingTimeMs;

    @Data
    public static class Question {
        private String id;
        private String type; // technical, behavioral, general, job 등
        private String question;
        private String intent; // 질문 의도
        private String category;
        private String difficulty;
        private String rationale; // 왜 이 질문인지
        private List<String> relatedSources; // 예: resume, portfolio, script
        private List<FollowUp> followUps; // 꼬리질문 (1개 예상)

        @Data
        public static class FollowUp {
            private String id;
            private String question;
            private String intent;
            private String rationale;
            private List<String> relatedSources;
        }
    }
}
