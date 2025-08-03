package ssafy.i13e206.feedback.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ssafy.i13e206.feedback.entity.Feedback;

@Repository
public interface FeedbackResultRepository extends JpaRepository<Feedback, String> {
}