package ssafy.i13e206.feedback.entity;

import jakarta.persistence.*;
import lombok.*;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;

@Entity
@Table(name = "pt_feedback")
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PtFeedback {

    @Id
    @Column(name = "pt_feedback_uuid", length = 36)
    private String ptFeedbackUuid;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumns({
            @JoinColumn(name = "pt_answer_attempt_uuid", referencedColumnName = "pt_answer_attempt_uuid", nullable = false),
            @JoinColumn(name = "attempt_number", referencedColumnName = "attempt_number", nullable = false)
    })
    private PTAnswerAttempt ptAnswerAttempt;

    @Column(name = "transcript", columnDefinition = "TEXT")
    private String transcript;

    @Column(name = "segment", columnDefinition = "TEXT")
    private String segment;

    @Column(name = "expression", columnDefinition = "TEXT")
    private String expression;
}
