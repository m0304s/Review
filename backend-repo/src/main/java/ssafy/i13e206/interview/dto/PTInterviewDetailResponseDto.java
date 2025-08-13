package ssafy.i13e206.interview.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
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
    private String enterpriseName;
    private String position;
    private InterviewType interviewType;
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Seoul")
    private LocalDateTime createdAt;
    private String time;
    private int questionCount;
    private List<RetryDto> retry;
    private List<QuestionDto> questions;
}
