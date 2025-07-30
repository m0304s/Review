package ssafy.i13e206.interview.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.List;

@Getter
@Builder
public class InterviewCreateResponseDto {
    private String interviewUuid;
    private List<QuestionDto> questions;

    @Getter
    @Builder
    public static class QuestionDto {
        private String questionUuid;
        private String question;
        private String purpose;
        private String suggestedAnswer;
    }
}