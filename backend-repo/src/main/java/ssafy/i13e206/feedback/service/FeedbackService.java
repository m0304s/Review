package ssafy.i13e206.feedback.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ssafy.i13e206.feedback.dto.PtFeedbackResponseDto;
import ssafy.i13e206.feedback.dto.PtPresentationFeedbackDto;
import ssafy.i13e206.feedback.dto.PtQuestionFeedbackDto;
import ssafy.i13e206.feedback.repository.FeedbackResultRepository; // 통합 Repository 사용
import ssafy.i13e206.interview.entity.Interview;
import ssafy.i13e206.interview.entity.PTInterview;
import ssafy.i13e206.interview.entity.Question;
import ssafy.i13e206.interview.repository.InterviewRepository;
import ssafy.i13e206.interview.repository.PTAnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTInterviewRepository;
import ssafy.i13e206.interview.repository.QuestionRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final InterviewRepository interviewRepository;
    private final PTInterviewRepository ptInterviewRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;
    private final QuestionRepository questionRepository;
    private final FeedbackResultRepository feedbackRepository; // 단일 Repository 주입

    @Transactional(readOnly = true)
    public PtFeedbackResponseDto getPtInterviewFeedback(String interviewUuid) {
        Interview interview = interviewRepository.findById(interviewUuid)
                .orElseThrow(() -> new IllegalArgumentException("해당하는 인터뷰를 찾을 수 없습니다. UUID: " + interviewUuid));

        PTInterview ptInterview = ptInterviewRepository.findByInterview(interview)
                .orElseThrow(() -> new IllegalArgumentException("해당 인터뷰는 PT 면접이 아닙니다."));

        // PT 발표에 대한 피드백 조회 (findByPtAnswerAttempt 사용)
        List<PtPresentationFeedbackDto> presentationFeedbacks = ptAnswerAttemptRepository.findByptInterviewOrderByAttemptNumber(ptInterview)
                .stream()
                .map(attempt -> {
                    // ptAnswerAttempt로 피드백을 찾음
                    return feedbackRepository.findByPtAnswerAttempt(attempt)
                            .map(feedback -> PtPresentationFeedbackDto.of(attempt, feedback))
                            .orElse(PtPresentationFeedbackDto.of(attempt, null));
                })
                .collect(Collectors.toList());

        // 후속 질문들에 대한 피드백 조회 (findByAnswerAttempt 사용)
        List<Question> allQuestions = questionRepository.findByInterview_InterviewUuidOrderByQuestionNumber(interviewUuid);
        List<PtQuestionFeedbackDto> questionFeedbacks = allQuestions.stream()
                .filter(q -> q.getParent() == null)
                .map(mainQuestion -> PtQuestionFeedbackDto.of(mainQuestion, allQuestions, feedbackRepository))
                .collect(Collectors.toList());

        return PtFeedbackResponseDto.builder()
                .interviewUuid(interview.getInterviewUuid())
                .ptTitle(ptInterview.getTitle())
                .ptSituation(ptInterview.getSituation())
                .presentationFeedbacks(presentationFeedbacks)
                .questionFeedbacks(questionFeedbacks)
                .build();
    }

    @Transactional(readOnly = true)
    public PtQuestionFeedbackDto getSingleQuestionFeedback(String questionUuid) {
        Question mainQuestion = questionRepository.findById(questionUuid)
                .orElseThrow(() -> new IllegalArgumentException("해당하는 질문을 찾을 수 없습니다. UUID: " + questionUuid));

        String interviewUuid = mainQuestion.getInterview().getInterviewUuid();
        List<Question> allQuestions = questionRepository.findByInterview_InterviewUuidOrderByQuestionNumber(interviewUuid);

        return PtQuestionFeedbackDto.of(mainQuestion, allQuestions, feedbackRepository);
    }
}
