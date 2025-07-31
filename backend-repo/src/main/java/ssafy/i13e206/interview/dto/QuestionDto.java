package ssafy.i13e206.interview.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class QuestionDto {
    private int questionNumber;
    private String question;
    private List<RetryDto> retry;
}
