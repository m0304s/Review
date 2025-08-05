package ssafy.i13e206.feedback.dto;

import lombok.Builder;
import lombok.Getter;
import ssafy.i13e206.feedback.entity.Feedback;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;

@Getter
@Builder
public class PtPresentationFeedbackDto {
    private String ptAnswerAttemptUuid;
    private Integer attemptNumber;
    private String feedbackUuid;
    private String transcript;
    private String segment;
    private String expression;

    public static PtPresentationFeedbackDto of(PTAnswerAttempt attempt, Feedback feedback) {
        if (attempt == null) return null;
        return PtPresentationFeedbackDto.builder()
                .ptAnswerAttemptUuid(attempt.getId().getPtAnswerAttemptUuid())
                .attemptNumber(attempt.getId().getAttemptNumber())
                .feedbackUuid(feedback != null ? feedback.getFeedbackUuid() : null)
                .transcript(feedback != null ? feedback.getTranscript() : null)
                .segment(feedback != null ? feedback.getSegment() : null)
                .expression(feedback != null ? feedback.getExpression() : null)
                .build();
    }
}
