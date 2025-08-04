package ssafy.i13e206.feedback.dto;

public record AnalysisResultRequest(
        String answerAttemptUuid,
        String transcript,
        AnalysisResult analysisResult
) {}