package ssafy.i13e206.feedback.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AnswerAttemptKeyDto {
    private String answerAttemptUuid;
    private int attemptNumber;
}
