package ssafy.i13e206.interview.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.company.entity.Recruit;
import ssafy.i13e206.interview.entity.InterviewSet;

public interface InterviewSetRepository extends JpaRepository<InterviewSet, String> {
    long countByInterviewSetsUuidAndRecruit(String interviewSetsUuid, Recruit recruit);
}
