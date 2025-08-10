package ssafy.i13e206.feedback.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "feedback_source")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PROTECTED)
public class FeedbackSource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "feedback_source_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feedback_uuid", nullable = false)
    private Feedback feedback; // 부모가 되는 Feedback 엔티티

    @Column(name = "source_type", length = 50) // "resume", "portfolio", "transcript"
    private String sourceType;

    @Lob // 긴 텍스트 저장을 위해
    @Column(name = "cited_content", columnDefinition = "TEXT")
    private String citedContent; // 인용된 실제 내용
}