package ssafy.i13e206.interview.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.PTInterview;

import java.util.List;
import java.util.Optional;

@Repository
public interface PTAnswerAttemptRepository extends JpaRepository<PTAnswerAttempt, String> {
    List<PTAnswerAttempt> findByPtInterviewOrderById_AttemptNumber(PTInterview ptInterview);
    long countByPtInterview(PTInterview ptInterview);
    Optional<PTAnswerAttempt> findTopByPtInterview_PtUuidOrderById_AttemptNumberDesc(String ptUuid);
    Optional<PTAnswerAttempt> findTopById_PtAnswerAttemptUuidOrderById_AttemptNumberDesc(String ptAnswerAttemptUuid);
}
