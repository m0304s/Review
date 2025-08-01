package ssafy.i13e206.interview.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import ssafy.i13e206.interview.entity.enums.InterviewType;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class PTInterviewDetailResponseDto {
    private String title;
    private String situation;
    private String whiteboard;
    private String enterpriseName;
    private String position;
    private InterviewType interviewType;
    private LocalDateTime createdAt;
    private String time;
    private int questionCount;
    private List<RetryDto> retry;
    private List<QuestionDto> questions;
}
