package ssafy.i13e206.feedback.dto;

import lombok.Builder;
import lombok.Getter;
// 통합된 단일 FeedbackRepository를 import 합니다.
import ssafy.i13e206.feedback.repository.FeedbackResultRepository;
import ssafy.i13e206.interview.entity.Question;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class PtQuestionFeedbackDto {
    private String questionUuid;
    private String question;
    private String intent;
    private List<FeedbackDto> feedbackList;
    private List<PtQuestionFeedbackDto> followUpQuestions;

    public static PtQuestionFeedbackDto of(Question question, List<Question> allQuestions, FeedbackResultRepository feedbackRepository) {
        // 자식(꼬리) 질문들을 찾아서 재귀적으로 DTO를 생성
        List<PtQuestionFeedbackDto> followUps = allQuestions.stream()
                .filter(q -> question.getQuestionUuid().equals(q.getParent() != null ? q.getParent().getQuestionUuid() : null))
                .map(followUp -> PtQuestionFeedbackDto.of(followUp, allQuestions, feedbackRepository))
                .collect(Collectors.toList());

        List<FeedbackDto> feedbacks = question.getAnswerAttempts().stream()
                .map(attempt -> feedbackRepository.findByAnswerAttempt(attempt).orElse(null))
                .filter(feedback -> feedback != null)
                .map(FeedbackDto::of)
                .collect(Collectors.toList());

        return PtQuestionFeedbackDto.builder()
                .questionUuid(question.getQuestionUuid())
                .question(question.getQuestion())
                .intent(question.getPurpose())
                .feedbackList(feedbacks)
                .followUpQuestions(followUps)
                .build();
    }
}