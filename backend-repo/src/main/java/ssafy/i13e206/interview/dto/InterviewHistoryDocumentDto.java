package ssafy.i13e206.interview.dto;

import lombok.Builder;
import lombok.Data;
import ssafy.i13e206.interview.entity.enums.InterviewType;

import java.time.LocalDateTime;

@Data
@Builder
public class InterviewHistoryDocumentDto {
    private String interviewUuid;
    private InterviewType InterviewType;
    private LocalDateTime createdAt;
    private LocalDateTime finishedAt;
    private String enterpriseName;
    private String position;
}
