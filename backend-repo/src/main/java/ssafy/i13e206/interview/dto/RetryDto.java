package ssafy.i13e206.interview.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class RetryDto {
    private String videoURL;
    private String purpose;
    private String suggestedAnswer;
    private String feedback;
    private String improvementSuggestions;
    private List<String> expressions;
    private String transcript;
    private List<SegmentDto> segments;
}
