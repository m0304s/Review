package ssafy.i13e206.interview.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class InterviewDetailResponseDto {
    private String interviewUuid;
    private String enterpriseName;
    private String position;
    private String interviewType;
    private String createdAt;
    private String time;
    private List<QuestionDto> questions;
}
