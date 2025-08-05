package ssafy.i13e206.feedback.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.GenericGenerator;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;

@Data
@Entity
@Table(name = "feedback")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Feedback {

    @Id
    @GeneratedValue(generator = "uuid2")
    @GenericGenerator(name = "uuid2", strategy = "uuid2")
    @Column(name = "feedback_uuid", length = 36)
    private String feedbackUuid;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumns({
            @JoinColumn(name = "answer_attempt_uuid", referencedColumnName = "answer_attempt_uuid", nullable = false),
            @JoinColumn(name = "attempt_number", referencedColumnName = "attempt_number", nullable = false)
    })
    private AnswerAttempt answerAttempt;

    @Column(name = "transcript", columnDefinition = "TEXT")
    private String transcript;

    @Column(name = "segment", columnDefinition = "TEXT")
    private String segment;

    @Column(name = "expression", columnDefinition = "TEXT")
    private String expression;

}