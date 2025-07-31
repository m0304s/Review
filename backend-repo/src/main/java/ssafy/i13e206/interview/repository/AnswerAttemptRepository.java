package ssafy.i13e206.interview.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.Question;
import java.util.List;

public interface AnswerAttemptRepository extends JpaRepository<AnswerAttempt, String> {

    boolean existsByQuestion(Question question);
    long countByQuestion(Question question);

    List<AnswerAttempt> findByQuestion_QuestionUuidOrderByAttemptNumber(String questionQuestionUuid);
}