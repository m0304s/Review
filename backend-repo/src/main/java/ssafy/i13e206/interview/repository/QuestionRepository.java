package ssafy.i13e206.interview.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.interview.entity.Question;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, String> {
    List<Question> findByInterview_InterviewUuidOrderByQuestionNumber(String interviewInterviewUuid);

    List<Question> findByParent_QuestionUuidOrderByQuestionNumberAsc(String parentQuestionUuid);

    List<Question> findByInterview_InterviewUuidOrderByQuestionNumberAsc(String interviewInterviewUuid);
}
