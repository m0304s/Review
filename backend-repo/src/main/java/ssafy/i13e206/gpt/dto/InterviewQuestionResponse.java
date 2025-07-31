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
        private String type; // technical, behavioral, general
        private String question;
        private String category;
        private String difficulty;
        private List<String> relatedSources; // 참조된 문서들
    }
} 