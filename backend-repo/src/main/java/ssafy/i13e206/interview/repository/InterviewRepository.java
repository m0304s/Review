package ssafy.i13e206.interview.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ssafy.i13e206.interview.entity.Interview;
import ssafy.i13e206.user.entity.User;

public interface InterviewRepository extends JpaRepository<Interview, String> {
    @Query("SELECT i FROM Interview i JOIN i.questions q JOIN q.answerAttempts a WHERE a.answerAttemptUuid = :answerAttemptUuid")
    Optional<Interview> findByAnswerAttemptUuid(@Param("answerAttemptUuid") String answerAttemptUuid);

    List<Interview> findByUser(User user);

    @Query("SELECT count(i) FROM Interview i WHERE i.user = :user AND i.createdAt BETWEEN :startDate AND :endDate")
    int countByUserAndCreatedAtBetween(@Param("user") User user, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

}
