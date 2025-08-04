package ssafy.i13e206.interview.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "pt_interviews")
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PTInterview {
    @Id
    @Column(name = "pt_uuid", length = 36)
    private String ptUuid;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_uuid", nullable = false, unique = true)
    private Interview interview;

    @Column(name = "title", nullable = false)
    private String title;

    @Lob
    @Column(nullable = false, columnDefinition = "TEXT")
    private String situation;

    @OneToMany(mappedBy = "ptInterview", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PTAnswerAttempt> ptAnswerAttempts;
}