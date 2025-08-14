package ssafy.i13e206.interview.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ssafy.i13e206.interview.entity.Interview;

public interface InterviewRepository extends JpaRepository<Interview, String> {
    @Query("SELECT i FROM Interview i JOIN i.questions q JOIN q.answerAttempts a WHERE a.answerAttemptUuid = :answerAttemptUuid")
    Optional<Interview> findByAnswerAttemptUuid(@Param("answerAttemptUuid") String answerAttemptUuid);
}
