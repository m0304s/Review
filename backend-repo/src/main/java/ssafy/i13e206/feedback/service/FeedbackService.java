package ssafy.i13e206.feedback.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ssafy.i13e206.feedback.dto.AnswerAttemptKeyDto;
import ssafy.i13e206.feedback.dto.PtFeedbackResponseDto;
import ssafy.i13e206.feedback.dto.PtPresentationFeedbackDto;
import ssafy.i13e206.feedback.dto.PtQuestionFeedbackDto;
import ssafy.i13e206.feedback.entity.Feedback;
import ssafy.i13e206.feedback.repository.FeedbackResultRepository; // 통합 Repository 사용
import ssafy.i13e206.interview.dto.ExpressionDto;
import ssafy.i13e206.interview.dto.SegmentDto;
import ssafy.i13e206.interview.entity.*;
import ssafy.i13e206.interview.repository.*;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final InterviewRepository interviewRepository;
    private final PTInterviewRepository ptInterviewRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;
    private final AnswerAttemptRepository answerAttemptRepository;
    private final QuestionRepository questionRepository;
    private final FeedbackResultRepository feedbackRepository;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public PtFeedbackResponseDto getPtInterviewFeedback(String ptAnswerAttemptUuid, int attemptNumber) {

        PTAnswerAttemptId ptAnswerAttemptId = new PTAnswerAttemptId(ptAnswerAttemptUuid, attemptNumber);
        PTAnswerAttempt ptAttempt = ptAnswerAttemptRepository.findById(ptAnswerAttemptId)
                .orElseThrow(() -> new IllegalArgumentException("해당 인터뷰를 찾을 수 없습니다."));

        Feedback ptFeedback = feedbackRepository
                .findByPtAnswerAttempt_Id_PtAnswerAttemptUuidAndPtAnswerAttempt_Id_AttemptNumber(
                        ptAnswerAttemptUuid, attemptNumber
                ).orElse(null);

        PtPresentationFeedbackDto presentationDto = PtPresentationFeedbackDto.of(
                ptAttempt,
                ptFeedback,
                json -> parseJsonList(json, new TypeReference<List<SegmentDto>>() {}),
                json -> parseJsonList(json, new TypeReference<List<ExpressionDto>>() {})
        );
        Interview interview = ptAttempt.getPtInterview().getInterview();
//        List<Question> allQuestions = questionRepository.findByInterview_InterviewUuidOrderByQuestionNumber(interview.getInterviewUuid());

//        List<PtQuestionFeedbackDto> questionFeedbacks = answerAttempts.stream()
//                .map(req -> {
//                    AnswerAttemptId answerAttemptId = new AnswerAttemptId(req.getAnswerAttemptUuid(), req.getAttemptNumber());
//                    AnswerAttempt attempt = answerAttemptRepository.findById(answerAttemptId)
//                            .orElseThrow(() -> new IllegalArgumentException("해당 AnswerAttempt가 존재하지 않습니다."));
//
//                    Question question = attempt.getQuestion();
//
//                    return PtQuestionFeedbackDto.of(question, allQuestions, feedbackRepository, attempt);
//
//                })
//                .collect(Collectors.toList());

        return PtFeedbackResponseDto.builder()
                .interviewUuid(interview.getInterviewUuid())
                .ptTitle(ptAttempt.getPtInterview().getTitle())
                .ptSituation(ptAttempt.getPtInterview().getSituation())
                .presentationFeedbacks(List.of(presentationDto))
//                .questionFeedbacks(questionFeedbacks)
                .build();
    }

    private <T> List<T> parseJsonList(String json, TypeReference<List<T>> typeReference) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, typeReference);
        } catch (JsonProcessingException e) {
            e.printStackTrace();
            return Collections.emptyList();
        }
    }

}
