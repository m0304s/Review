package ssafy.i13e206.feedback.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ssafy.i13e206.feedback.dto.AnalysisResultRequest;
import ssafy.i13e206.feedback.dto.FeedbackResponseDto;
import ssafy.i13e206.feedback.entity.Feedback;
import ssafy.i13e206.feedback.repository.FeedbackResultRepository;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.enums.AttemptStatus;
import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTAnswerAttemptRepository;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalysisResultService {

    private final FeedbackResultRepository feedbackResultRepository;
    private final AnswerAttemptRepository answerAttemptRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;
    private final ObjectMapper objectMapper;
    private final String OPENVIDU_BASE_URL="https://i13e206.p.ssafy.io/recordings/";

    @Transactional
    public void saveAnalysisResult(AnalysisResultRequest request) {
        Feedback.FeedbackBuilder feedbackBuilder = Feedback.builder();
        String videoPath = OPENVIDU_BASE_URL + request.answerAttemptUuid() + "/" + request.answerAttemptUuid() + ".mp4";

        Optional<AnswerAttempt> answerAttemptOptional = answerAttemptRepository.findTopById_AnswerAttemptUuidOrderById_AttemptNumberDesc(request.answerAttemptUuid());

        if (answerAttemptOptional.isPresent()) {
            // --- 일반/직무 면접 처리 ---
            AnswerAttempt answerAttempt = answerAttemptOptional.get();
            answerAttempt.setVideoPath(videoPath);
            answerAttempt.setStatus(AttemptStatus.COMPLETED);
            feedbackBuilder.answerAttempt(answerAttempt);
        } else {
            Optional<PTAnswerAttempt> ptAnswerAttemptOptional = ptAnswerAttemptRepository.findTopById_PtAnswerAttemptUuidOrderById_AttemptNumberDesc(request.answerAttemptUuid());

            if (ptAnswerAttemptOptional.isPresent()) {
                // --- PT 면접 처리 ---
                PTAnswerAttempt ptAnswerAttempt = ptAnswerAttemptOptional.get();
                ptAnswerAttempt.setVideoPath(videoPath);
                ptAnswerAttempt.setStatus(AttemptStatus.COMPLETED);
                feedbackBuilder.ptAnswerAttempt(ptAnswerAttempt);
            } else {
                throw new IllegalArgumentException("Invalid answerAttemptUuid: " + request.answerAttemptUuid());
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