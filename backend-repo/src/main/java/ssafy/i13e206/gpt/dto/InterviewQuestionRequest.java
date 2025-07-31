package ssafy.i13e206.gpt.dto;

import lombok.Data;

@Data
public class InterviewQuestionRequest {
    private String interviewSetUuid;
    private Integer questionCount = 10;
    private String questionType = "comprehensive"; // technical, behavioral, comprehensive
    private String difficulty = "medium"; // easy, medium, hard
    private Boolean useRag = true; // RAG 사용 여부
} 