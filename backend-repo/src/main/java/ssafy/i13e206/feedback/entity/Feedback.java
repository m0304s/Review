package ssafy.i13e206.feedback.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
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
    @JoinColumn(name = "answerAttempt_uuid", nullable = false)
    private AnswerAttempt answerAttempt;

    @Column(name = "transcript", columnDefinition = "TEXT")
    private String transcript;

    @Column(name = "segment", columnDefinition = "TEXT")
    private String segment;

    @Column(name = "expression", columnDefinition = "TEXT")
    private String expression;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pt_answer_attempt_uuid")
    private PTAnswerAttempt ptAnswerAttempt;
}