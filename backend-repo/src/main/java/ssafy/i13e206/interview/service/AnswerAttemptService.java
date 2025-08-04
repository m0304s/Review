package ssafy.i13e206.interview.service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import ssafy.i13e206.interview.dto.AttemptResponseDto;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.PTInterview;
import ssafy.i13e206.interview.entity.Question;
import ssafy.i13e206.interview.entity.enums.AttemptStatus;
import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTAnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTInterviewRepository;
import ssafy.i13e206.interview.repository.QuestionRepository;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AnswerAttemptService {

    private final QuestionRepository questionRepository;
    private final AnswerAttemptRepository answerAttemptRepository;
    private final PTInterviewRepository ptInterviewRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;

    @Transactional
    public AttemptResponseDto createAttempt(String userUuid, String id) {
        Optional<Question> questionOptional = questionRepository.findById(id);

        if (questionOptional.isPresent()) {
            // --- 일반/직무 면접 답변 시도 생성 ---
            Question question = questionOptional.get();

            if (question.getParent() != null) { // 꼬리 질문인 경우
                if (answerAttemptRepository.existsByQuestion(question)) {
                    throw new IllegalStateException("꼬리 질문은 재시도할 수 없습니다.");
                }
            }
            long attemptCount = answerAttemptRepository.countByQuestion(question);
            int nextAttemptNumber = (int) attemptCount + 1;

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
        } else {
            Optional<PTInterview> ptInterviewOptional = ptInterviewRepository.findById(id);

            if (ptInterviewOptional.isPresent()) {
                // --- PT 면접 답변 시도 생성 ---
                PTInterview ptInterview = ptInterviewOptional.get();

                long attemptCount = ptAnswerAttemptRepository.countByPtInterview(ptInterview);
                int nextAttemptNumber = (int) attemptCount + 1;

                PTAnswerAttempt ptAttempt = PTAnswerAttempt.builder()
                        .ptAnswerAttemptUuid(UUID.randomUUID().toString())
                        .ptInterview(ptInterview)
                        .attemptNumber(nextAttemptNumber)
                        .status(AttemptStatus.PENDING)
                        .build();
                ptAnswerAttemptRepository.save(ptAttempt);

                return AttemptResponseDto.builder()
                        .sessionId(ptAttempt.getPtAnswerAttemptUuid())
                        .build();
            } else {
                throw new IllegalArgumentException("유효하지 않은 질문 또는 PT 면접 UUID 입니다: " + id);
            }
        }
    }
}