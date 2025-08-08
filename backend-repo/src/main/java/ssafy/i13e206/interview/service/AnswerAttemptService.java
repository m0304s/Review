package ssafy.i13e206.interview.service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ssafy.i13e206.interview.dto.AttemptResponseDto;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.Question;
import ssafy.i13e206.interview.entity.enums.AttemptStatus;
import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
import ssafy.i13e206.interview.repository.QuestionRepository;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AnswerAttemptService {

    private final QuestionRepository questionRepository;
    private final AnswerAttemptRepository answerAttemptRepository;

    @Transactional
    public AttemptResponseDto createAttempt(String userUuid, String questionUuid) {
        Question question = questionRepository.findById(questionUuid)
                .orElseThrow(() -> new IllegalArgumentException("Question not found"));

        // 2. 꼬리 질문 재시도 방지 및 재시도 횟수 계산 로직
        if (question.getParent() != null) { // 꼬리 질문인 경우
            if (answerAttemptRepository.existsByQuestion(question)) {
                throw new IllegalStateException("꼬리 질문은 재시도할 수 없습니다.");
            }
        }
        long attemptCount = answerAttemptRepository.countByQuestion(question);
        int nextAttemptNumber = (int) attemptCount + 1;

        // 3. 새로운 AnswerAttempt 레코드 생성 및 저장
        AnswerAttempt attempt = AnswerAttempt.builder()
                .answerAttemptUuid(UUID.randomUUID().toString())
                .question(question)
                .attemptNumber(nextAttemptNumber)
                .status(AttemptStatus.PENDING)
                .build();
        answerAttemptRepository.save(attempt);

        return AttemptResponseDto.builder()
                .sessionId(attempt.getAnswerAttemptUuid())
                .build();
    }
}