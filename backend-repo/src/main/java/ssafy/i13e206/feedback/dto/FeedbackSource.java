package ssafy.i13e206.feedback.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class FeedbackSource {
    private String sourceType;
    private String citedContent;
}
