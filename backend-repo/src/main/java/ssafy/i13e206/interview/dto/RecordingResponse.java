package ssafy.i13e206.interview.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RecordingResponse {
    private String id;
    private String sessionId;
    private String status;
    private long duration;
    private String url;
}