package ssafy.i13e206.feedback.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ssafy.i13e206.feedback.dto.AnalysisResultRequest;
import ssafy.i13e206.feedback.dto.FeedbackResponseDto;
import ssafy.i13e206.feedback.entity.Feedback;
import ssafy.i13e206.feedback.repository.FeedbackResultRepository;
import ssafy.i13e206.interview.entity.*; // ID 클래스 임포트
import ssafy.i13e206.interview.entity.enums.AttemptStatus;
import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTAnswerAttemptRepository;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class AnalysisResultService {

    private final FeedbackResultRepository feedbackResultRepository;
    private final AnswerAttemptRepository answerAttemptRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public void saveAnalysisResult(AnalysisResultRequest request) {
        String recordingId = request.recordingId();
        String[] parts = recordingId.split("~");
        String sessionId = parts[0];
        int attemptNumber = (parts.length > 1) ? Integer.parseInt(parts[1]) + 1 : 1;

        log.info("분석 결과 처리 시작: sessionId={}, attemptNumber={}", sessionId, attemptNumber);

        Feedback.FeedbackBuilder feedbackBuilder = Feedback.builder();

        AnswerAttemptId attemptId = new AnswerAttemptId(sessionId, attemptNumber);
        Optional<AnswerAttempt> answerAttemptOptional = answerAttemptRepository.findById(attemptId);

        if (answerAttemptOptional.isPresent()) {
            AnswerAttempt answerAttempt = answerAttemptOptional.get();
            answerAttempt.setStatus(AttemptStatus.COMPLETED);
            feedbackBuilder.answerAttempt(answerAttempt);
        } else {
            PTAnswerAttemptId ptAttemptId = new PTAnswerAttemptId(sessionId, attemptNumber);
            Optional<PTAnswerAttempt> ptAnswerAttemptOptional = ptAnswerAttemptRepository.findById(ptAttemptId);

            if (ptAnswerAttemptOptional.isPresent()) {
                PTAnswerAttempt ptAnswerAttempt = ptAnswerAttemptOptional.get();
                ptAnswerAttempt.setStatus(AttemptStatus.COMPLETED);
                feedbackBuilder.ptAnswerAttempt(ptAnswerAttempt);
            } else {
                throw new IllegalArgumentException("Invalid recordingId: " + recordingId);
            }
        }

        String segmentJson = null;
        String expressionJson = null;
        try {
            if (request.analysisResult() != null) {
                if (request.analysisResult().segments() != null) {
                    segmentJson = objectMapper.writeValueAsString(request.analysisResult().segments());
                }
                if (request.analysisResult().expressions() != null) {
                    expressionJson = objectMapper.writeValueAsString(request.analysisResult().expressions());
                }
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to process analysis result JSON", e);
        }

        Feedback feedback = feedbackBuilder
                .transcript(request.transcript())
                .segment(segmentJson)
                .expression(expressionJson)
                .build();

        feedbackResultRepository.save(feedback);
    }

    public Optional<FeedbackResponseDto> getAnalysisResult(String feedbackUuid) {
        return feedbackResultRepository.findById(feedbackUuid)
                .map(FeedbackResponseDto::fromEntity);
    }
}
