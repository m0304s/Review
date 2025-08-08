package ssafy.i13e206.feedback.dto;

import ssafy.i13e206.feedback.entity.Feedback;

public record FeedbackResponseDto(
        String feedbackUuid,
        String answerAttemptUuid,
        String transcript,
        String segment,
        String expression
) {
    public static FeedbackResponseDto fromEntity(Feedback feedback) {
        return new FeedbackResponseDto(
                feedback.getFeedbackUuid(),
                feedback.getAnswerAttempt().getId().getAnswerAttemptUuid(),
                feedback.getTranscript(),
                feedback.getSegment(),
                feedback.getExpression()
        );
    }
}