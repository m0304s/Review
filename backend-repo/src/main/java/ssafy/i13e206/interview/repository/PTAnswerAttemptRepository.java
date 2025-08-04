package ssafy.i13e206.interview.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.PTInterview;

import java.util.List;

@Repository
public interface PTAnswerAttemptRepository extends JpaRepository<PTAnswerAttempt, String> {
    List<PTAnswerAttempt> findByptInterviewOrderByAttemptNumber(PTInterview ptInterview);
    long countByPtInterview(PTInterview ptInterview);
}
